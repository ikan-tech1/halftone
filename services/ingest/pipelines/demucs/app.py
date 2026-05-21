"""
Halftone Ingest Pipeline — Demucs stem separation
Modal app: demucs.app

Separates audio into 4 stems: vocals, drums, bass, other.
Uses htdemucs_ft (fine-tuned, best quality on SDR).

Storage: R2 at halftone-stems/{track_id}/{stem}.opus
Cost model: precompute for top 10% of catalog; on-demand for long tail.
See ARCHITECTURE.md §4.2, 04-ai-features.md §2.3.

NOT for real-time use — stems are ~4x audio size.
"""

import modal

app = modal.App("halftone-demucs")

demucs_image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "git")
    .pip_install(
        "demucs==4.0.1",
        "torch==2.3.0",
        "torchaudio==2.3.0",
        "httpx==0.27.0",
        "boto3==1.34.0",
    )
)

model_volume = modal.Volume.from_name("halftone-model-cache", create_if_missing=True)
MODEL_DIR = "/model-cache"


@app.function(
    image=demucs_image,
    gpu="A10G",
    volumes={MODEL_DIR: model_volume},
    timeout=600,
    memory=16384,
    secrets=[modal.Secret.from_name("halftone-r2-secret")],
)
def separate_stems(
    track_id: str,
    audio_url: str,
    r2_bucket: str,
    r2_endpoint: str,
) -> dict:
    """
    Separate a track into 4 stems and upload to R2.
    Returns { track_id, vocals_url, drums_url, bass_url, other_url, model_version }
    """
    import httpx
    import tempfile
    import os
    import boto3
    from demucs.pretrained import get_model
    from demucs.apply import apply_model
    import torchaudio
    import torch

    # Download audio
    with httpx.Client(timeout=120) as client:
        resp = client.get(audio_url)
        resp.raise_for_status()

    with tempfile.TemporaryDirectory() as tmpdir:
        audio_path = os.path.join(tmpdir, "input.mp3")
        with open(audio_path, "wb") as f:
            f.write(resp.content)

        # Load model
        model = get_model("htdemucs_ft")
        model.eval()
        device = "cuda" if torch.cuda.is_available() else "cpu"
        model = model.to(device)

        # Load audio
        wav, sr = torchaudio.load(audio_path)
        wav = wav.to(device)
        wav = wav.unsqueeze(0)  # Add batch dimension

        # Separate
        with torch.no_grad():
            sources = apply_model(model, wav, device=device)

        # sources shape: (batch=1, stems=4, channels=2, time)
        stems = sources[0]  # Remove batch dimension
        stem_names = model.sources  # ['drums', 'bass', 'other', 'vocals']

        # Upload each stem to R2 as Opus 256k
        r2 = boto3.client(
            "s3",
            endpoint_url=r2_endpoint,
            aws_access_key_id=os.environ["R2_ACCESS_KEY"],
            aws_secret_access_key=os.environ["R2_SECRET_KEY"],
        )

        stem_urls: dict[str, str] = {}
        for i, stem_name in enumerate(stem_names):
            stem_path = os.path.join(tmpdir, f"{stem_name}.wav")
            torchaudio.save(stem_path, stems[i].cpu(), sr)

            # Convert to Opus
            opus_path = stem_path.replace(".wav", ".opus")
            os.system(f"ffmpeg -i {stem_path} -c:a libopus -b:a 256k {opus_path} -y -loglevel error")

            key = f"halftone-stems/{track_id}/{stem_name}.opus"
            with open(opus_path, "rb") as f:
                r2.put_object(Bucket=r2_bucket, Key=key, Body=f)

            stem_urls[stem_name] = f"{r2_endpoint}/{r2_bucket}/{key}"

        return {
            "track_id": track_id,
            "vocals_url": stem_urls.get("vocals"),
            "drums_url": stem_urls.get("drums"),
            "bass_url": stem_urls.get("bass"),
            "other_url": stem_urls.get("other"),
            "model_version": "htdemucs_ft",
        }
