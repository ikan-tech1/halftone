"""
Halftone Ingest Pipeline — CLAP 512-d embeddings
Modal app: clap.app

Computes text-music cross-modal embeddings using CLAP (microsoft/clap).
Used for NL search ("moody jazz with brushes"), Sonic Adventures,
and mood-from-text playlist generation.

Stored in embedding_clap (pgvector 512-d, HNSW index).
See ARCHITECTURE.md §4.2, 04-ai-features.md §2.2.
"""

import modal

app = modal.App("halftone-clap")

clap_image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "git")
    .pip_install(
        "torch==2.3.0",
        "transformers==4.44.0",
        "librosa==0.10.2",
        "soundfile==0.12.1",
        "numpy==1.26.4",
        "httpx==0.27.0",
        "accelerate==0.33.0",
    )
)

model_volume = modal.Volume.from_name("halftone-model-cache", create_if_missing=True)
MODEL_DIR = "/model-cache"


@app.function(
    image=clap_image,
    gpu="A10G",
    volumes={MODEL_DIR: model_volume},
    timeout=600,
    memory=8192,
)
def compute_audio_embedding(track_id: str, audio_url: str) -> dict:
    """Compute CLAP audio embedding for a track."""
    import httpx
    import numpy as np
    import tempfile
    import os
    import torch
    from transformers import ClapModel, ClapProcessor

    model = ClapModel.from_pretrained("laion/clap-htsat-unfused", cache_dir=MODEL_DIR)
    processor = ClapProcessor.from_pretrained("laion/clap-htsat-unfused", cache_dir=MODEL_DIR)

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = model.to(device)
    model.eval()

    with httpx.Client(timeout=60) as client:
        resp = client.get(audio_url)
        resp.raise_for_status()

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(resp.content)
        tmp_path = f.name

    try:
        import librosa
        y, sr = librosa.load(tmp_path, sr=48000, mono=True, duration=30)

        inputs = processor(audios=y, sampling_rate=sr, return_tensors="pt").to(device)

        with torch.no_grad():
            audio_features = model.get_audio_features(**inputs)

        embedding = audio_features.cpu().numpy().squeeze()
        embedding = embedding / (np.linalg.norm(embedding) + 1e-8)

        return {
            "track_id": track_id,
            "vec": embedding.tolist(),
            "model_version": "clap-htsat-unfused",
        }
    finally:
        os.unlink(tmp_path)


@app.function(
    image=clap_image,
    gpu="A10G",
    volumes={MODEL_DIR: model_volume},
    timeout=120,
    memory=4096,
)
def embed_text(text: str) -> list[float]:
    """
    Embed a text query for CLAP cross-modal retrieval.
    Called by the NL search endpoint when intent = vibe.
    Returns 512-d normalized embedding.
    """
    import numpy as np
    import torch
    from transformers import ClapModel, ClapProcessor

    model = ClapModel.from_pretrained("laion/clap-htsat-unfused", cache_dir=MODEL_DIR)
    processor = ClapProcessor.from_pretrained("laion/clap-htsat-unfused", cache_dir=MODEL_DIR)

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = model.to(device)
    model.eval()

    inputs = processor(text=[text], return_tensors="pt", padding=True).to(device)

    with torch.no_grad():
        text_features = model.get_text_features(**inputs)

    embedding = text_features.cpu().numpy().squeeze()
    embedding = embedding / (np.linalg.norm(embedding) + 1e-8)
    return embedding.tolist()


@app.function(
    image=clap_image,
    gpu="A10G",
    volumes={MODEL_DIR: model_volume},
    timeout=1800,
)
def batch_embed(jobs: list[dict]) -> list[dict]:
    results = []
    for job in jobs:
        try:
            result = compute_audio_embedding.remote(job["track_id"], job["audio_url"])
            results.append({"status": "ok", **result})
        except Exception as e:
            results.append({
                "status": "error",
                "track_id": job["track_id"],
                "error": str(e),
            })
    return results
