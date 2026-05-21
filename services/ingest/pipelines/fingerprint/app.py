"""
Halftone Ingest Pipeline — Chromaprint fingerprinting
Modal app: fingerprint.app

Uses fpcalc (Chromaprint binary) via subprocess — LGPL, dynamic-link only.
Used for deduplication across providers and user uploads.
See ARCHITECTURE.md §4.2, 09.1.
"""

import modal

app = modal.App("halftone-fingerprint")

fingerprint_image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "libchromaprint-tools")
    .pip_install("httpx==0.27.0", "numpy==1.26.4")
)


@app.function(
    image=fingerprint_image,
    cpu=1,
    memory=1024,
    timeout=120,
)
def compute_fingerprint(track_id: str, audio_url: str) -> dict:
    """
    Compute Chromaprint fingerprint for deduplication.
    Returns { track_id, chromaprint: str }
    """
    import httpx
    import subprocess
    import tempfile
    import os

    with httpx.Client(timeout=60) as client:
        resp = client.get(audio_url)
        resp.raise_for_status()

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(resp.content)
        tmp_path = f.name

    try:
        result = subprocess.run(
            ["fpcalc", "-raw", "-length", "120", tmp_path],
            capture_output=True,
            text=True,
            timeout=60,
        )

        if result.returncode != 0:
            raise RuntimeError(f"fpcalc failed: {result.stderr}")

        # Parse output: FINGERPRINT=<fingerprint>
        lines = result.stdout.strip().split("\n")
        fingerprint = ""
        for line in lines:
            if line.startswith("FINGERPRINT="):
                fingerprint = line.split("=", 1)[1]
                break

        return {
            "track_id": track_id,
            "chromaprint": fingerprint,
        }
    finally:
        os.unlink(tmp_path)


@app.function(image=fingerprint_image, timeout=1800)
def batch_fingerprint(jobs: list[dict]) -> list[dict]:
    results = []
    for job in jobs:
        try:
            result = compute_fingerprint.remote(job["track_id"], job["audio_url"])
            results.append({"status": "ok", **result})
        except Exception as e:
            results.append({
                "status": "error",
                "track_id": job["track_id"],
                "error": str(e),
            })
    return results
