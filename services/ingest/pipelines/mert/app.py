"""
Halftone Ingest Pipeline — MERT 768-d embeddings
Modal app: mert.app

Computes per-track music-music similarity embeddings using MERT-v1-95M.
Stored in embedding_mert (pgvector 768-d, HNSW index).

GPU: A10G (sufficient for MERT-95M inference).
Batch size: 4 tracks at once on A10G.
Throughput: ~50 tracks/min on A10G.

See ARCHITECTURE.md §4.2, 04-ai-features.md §2.2.
"""

import modal

app = modal.App("halftone-mert")

mert_image = (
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

# Volume for caching model weights (~400MB for MERT-95M)
model_volume = modal.Volume.from_name("halftone-model-cache", create_if_missing=True)

MODEL_DIR = "/model-cache"


def download_model():
    from transformers import AutoModel, AutoProcessor
    AutoModel.from_pretrained("m-a-p/MERT-v1-95M", trust_remote_code=True, cache_dir=MODEL_DIR)
    AutoProcessor.from_pretrained("m-a-p/MERT-v1-95M", trust_remote_code=True, cache_dir=MODEL_DIR)


@app.function(
    image=mert_image,
    gpu="A10G",
    volumes={MODEL_DIR: model_volume},
    timeout=600,
    memory=8192,
)
def compute_mert_embedding(track_id: str, audio_url: str) -> dict:
    """
    Compute MERT-95M embedding for a single track.
    Returns { track_id, vec: list[float] (768-d), model_version }
    """
    import httpx
    import numpy as np
    import tempfile
    import os
    import torch
    from transformers import AutoModel, AutoProcessor

    # Load model (cached on volume after first run)
    model = AutoModel.from_pretrained(
        "m-a-p/MERT-v1-95M",
        trust_remote_code=True,
        cache_dir=MODEL_DIR,
    )
    processor = AutoProcessor.from_pretrained(
        "m-a-p/MERT-v1-95M",
        trust_remote_code=True,
        cache_dir=MODEL_DIR,
    )

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = model.to(device)
    model.eval()

    # Download audio
    with httpx.Client(timeout=60) as client:
        resp = client.get(audio_url)
        resp.raise_for_status()

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(resp.content)
        tmp_path = f.name

    try:
        import librosa
        y, sr = librosa.load(tmp_path, sr=24000, mono=True, duration=30)  # 30s window

        inputs = processor(y, sampling_rate=sr, return_tensors="pt").to(device)

        with torch.no_grad():
            outputs = model(**inputs, output_hidden_states=True)

        # Mean-pool over all hidden states for a robust embedding
        all_hidden_states = torch.stack(outputs.hidden_states)
        embedding = all_hidden_states.mean(dim=[0, 2]).squeeze().cpu().numpy()

        # Normalize to unit vector for cosine similarity in pgvector
        embedding = embedding / (np.linalg.norm(embedding) + 1e-8)

        return {
            "track_id": track_id,
            "vec": embedding.tolist(),
            "model_version": "mert-v1-95m",
        }
    finally:
        os.unlink(tmp_path)


@app.function(
    image=mert_image,
    gpu="A10G",
    volumes={MODEL_DIR: model_volume},
    timeout=1800,
    memory=8192,
)
def batch_embed(jobs: list[dict]) -> list[dict]:
    """Process a batch of tracks. Each job: { track_id, audio_url }"""
    results = []
    for job in jobs:
        try:
            result = compute_mert_embedding.remote(job["track_id"], job["audio_url"])
            results.append({"status": "ok", **result})
        except Exception as e:
            results.append({
                "status": "error",
                "track_id": job["track_id"],
                "error": str(e),
            })
    return results


if __name__ == "__main__":
    with app.run():
        result = compute_mert_embedding.remote(
            "test-track-id",
            "https://archive.org/download/some-test/test.mp3",
        )
        print(f"Embedding shape: {len(result['vec'])}d")
        print(f"Model: {result['model_version']}")
