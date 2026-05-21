"""
Halftone Ingest Pipeline — Essentia / librosa audio feature extraction
Modal app: essentia.app

Computes per-track: BPM, key, mode, danceability, energy, loudness (LUFS),
instrumentalness, mood_tags.

Uses librosa (ISC) for v1 — avoids Essentia AGPL licensing issue.
ARCHITECTURE.md §4.2: librosa covers ~80% of what Essentia does; revisit at scale.

Cost model: per-second GPU billing on Modal.
See ARCHITECTURE.md §7.3.
"""

import modal
import json
from pathlib import Path

app = modal.App("halftone-essentia")

# Container image with librosa and its audio deps
audio_image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "libsndfile1")
    .pip_install(
        "librosa==0.10.2",
        "soundfile==0.12.1",
        "numpy==1.26.4",
        "httpx==0.27.0",
        "psycopg2-binary==2.9.9",
    )
)


@app.function(
    image=audio_image,
    cpu=2,
    memory=4096,
    timeout=300,
)
def extract_audio_features(track_id: str, audio_url: str) -> dict:
    """
    Download audio from signed R2 URL and extract librosa features.
    Returns a dict matching the audio_features table schema.
    """
    import librosa
    import numpy as np
    import httpx
    import tempfile
    import os

    # Download audio to temp file
    with httpx.Client(timeout=60) as client:
        resp = client.get(audio_url)
        resp.raise_for_status()

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(resp.content)
        tmp_path = f.name

    try:
        y, sr = librosa.load(tmp_path, sr=None, mono=True)

        # BPM via beat tracking
        tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
        bpm = float(tempo[0]) if hasattr(tempo, "__len__") else float(tempo)

        # Key and mode via chroma + template matching
        chroma = librosa.feature.chroma_cqt(y=y, sr=sr)
        chroma_mean = chroma.mean(axis=1)
        key_idx = int(chroma_mean.argmax())
        key_names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
        key = key_names[key_idx]

        # Rough major/minor mode via tonal centroid features
        tonnetz = librosa.feature.tonnetz(y=librosa.effects.harmonic(y), sr=sr)
        mode = "major" if tonnetz.mean() > 0 else "minor"

        # Energy via RMS
        rms = librosa.feature.rms(y=y)
        energy = float(np.clip(rms.mean() * 10, 0, 1))

        # Loudness LUFS (approximation via RMS in dB)
        loudness_lufs = float(librosa.amplitude_to_db(rms.mean()))

        # Danceability proxy: beat strength consistency
        onset_env = librosa.onset.onset_strength(y=y, sr=sr)
        beat_consistency = float(1.0 - np.std(onset_env) / (np.mean(onset_env) + 1e-6))
        danceability = float(np.clip(beat_consistency, 0, 1))

        # Instrumentalness via spectral flatness + MFCC voice likelihood
        spec_flatness = librosa.feature.spectral_flatness(y=y)
        instrumentalness = float(np.clip(1.0 - spec_flatness.mean() * 10, 0, 1))

        # Mood tags (simple energy/tempo heuristics — CLAP handles real semantics)
        mood_tags = []
        if energy > 0.7:
            mood_tags.append("energetic")
        if energy < 0.3:
            mood_tags.append("calm")
        if bpm > 130:
            mood_tags.append("fast")
        if bpm < 80:
            mood_tags.append("slow")
        if instrumentalness > 0.7:
            mood_tags.append("instrumental")

        return {
            "track_id": track_id,
            "bpm": bpm,
            "key": key,
            "mode": mode,
            "danceability": danceability,
            "energy": energy,
            "loudness_lufs": loudness_lufs,
            "instrumentalness": instrumentalness,
            "mood_tags": mood_tags,
        }
    finally:
        os.unlink(tmp_path)


@app.function(image=audio_image)
def batch_extract(jobs: list[dict]) -> list[dict]:
    """Process a batch of tracks. Each job: { track_id, audio_url }"""
    results = []
    for job in jobs:
        try:
            result = extract_audio_features.remote(job["track_id"], job["audio_url"])
            results.append({"status": "ok", **result})
        except Exception as e:
            results.append({
                "status": "error",
                "track_id": job["track_id"],
                "error": str(e),
            })
    return results


if __name__ == "__main__":
    # Local test
    with app.run():
        result = extract_audio_features.remote(
            "test-track-id",
            "https://archive.org/download/some-test-audio/test.mp3",
        )
        print(json.dumps(result, indent=2))
