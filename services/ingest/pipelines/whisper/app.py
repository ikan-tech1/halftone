"""
Halftone Ingest Pipeline — Whisper lyric transcription + WhisperX alignment
Modal app: whisper.app

Pipeline:
  1. Download audio
  2. Run Demucs vocal isolation (optional, improves WER significantly)
  3. Transcribe with Whisper large-v3-turbo (8x faster than large-v3)
  4. Align word timestamps with WhisperX (wav2vec2 forced alignment)
  5. Store in lyrics table (synced JSONB + plain text)

See ARCHITECTURE.md §4.2, 04-ai-features.md §2.4.
"""

import modal

app = modal.App("halftone-whisper")

whisper_image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "git")
    .pip_install(
        "faster-whisper==1.0.3",
        "whisperx==3.3.0",
        "torch==2.3.0",
        "torchaudio==2.3.0",
        "librosa==0.10.2",
        "soundfile==0.12.1",
        "numpy==1.26.4",
        "httpx==0.27.0",
    )
)

model_volume = modal.Volume.from_name("halftone-model-cache", create_if_missing=True)
MODEL_DIR = "/model-cache"


@app.function(
    image=whisper_image,
    gpu="A10G",
    volumes={MODEL_DIR: model_volume},
    timeout=600,
    memory=12288,
)
def transcribe_track(
    track_id: str,
    audio_url: str,
    lang: str = "en",
    use_vocal_stem: bool = False,
    vocal_stem_url: str | None = None,
) -> dict:
    """
    Transcribe and word-align lyrics for a track.
    Returns { track_id, source, plain, synced, lang }

    synced format: [{ word, start, end, score }]
    """
    import httpx
    import tempfile
    import os
    from faster_whisper import WhisperModel
    import whisperx

    # Download audio (or vocal stem if available)
    url = vocal_stem_url if (use_vocal_stem and vocal_stem_url) else audio_url
    with httpx.Client(timeout=120) as client:
        resp = client.get(url)
        resp.raise_for_status()

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(resp.content)
        tmp_path = f.name

    try:
        device = "cuda"
        compute_type = "float16"

        # Step 1: Transcribe with Whisper large-v3-turbo
        model = WhisperModel(
            "large-v3-turbo",
            device=device,
            compute_type=compute_type,
            download_root=MODEL_DIR,
        )
        segments, info = model.transcribe(
            tmp_path,
            language=lang if lang != "auto" else None,
            word_timestamps=True,
            beam_size=5,
            vad_filter=True,
        )

        plain_text = ""
        raw_segments = []
        for seg in segments:
            plain_text += seg.text + " "
            raw_segments.append({
                "text": seg.text,
                "start": seg.start,
                "end": seg.end,
                "words": [
                    {"word": w.word, "start": w.start, "end": w.end, "score": w.probability}
                    for w in (seg.words or [])
                ],
            })

        # Step 2: WhisperX forced alignment for sub-50ms accuracy
        aligned_segments = raw_segments  # Default to Whisper timestamps
        try:
            wx_model, metadata = whisperx.load_align_model(
                language_code=info.language,
                device=device,
                model_dir=MODEL_DIR,
            )
            audio = whisperx.load_audio(tmp_path)
            aligned = whisperx.align(
                raw_segments,
                wx_model,
                metadata,
                audio,
                device,
                return_char_alignments=False,
            )
            aligned_segments = aligned.get("segments", raw_segments)
        except Exception:
            pass  # Fall back to Whisper timestamps

        # Build the synced word list (for karaoke-style display)
        synced_words = []
        for seg in aligned_segments:
            for word in seg.get("words", []):
                synced_words.append({
                    "word": word.get("word", ""),
                    "start": word.get("start", 0),
                    "end": word.get("end", 0),
                    "score": word.get("score", 1.0),
                })

        return {
            "track_id": track_id,
            "source": "whisper-large-v3-turbo",
            "plain": plain_text.strip(),
            "synced": synced_words,
            "lang": info.language,
        }
    finally:
        os.unlink(tmp_path)


@app.function(
    image=whisper_image,
    gpu="A10G",
    volumes={MODEL_DIR: model_volume},
    timeout=3600,
)
def batch_transcribe(jobs: list[dict]) -> list[dict]:
    """
    Batch transcription. Each job: { track_id, audio_url, lang?, vocal_stem_url? }
    """
    results = []
    for job in jobs:
        try:
            result = transcribe_track.remote(
                job["track_id"],
                job["audio_url"],
                job.get("lang", "en"),
                use_vocal_stem=bool(job.get("vocal_stem_url")),
                vocal_stem_url=job.get("vocal_stem_url"),
            )
            results.append({"status": "ok", **result})
        except Exception as e:
            results.append({
                "status": "error",
                "track_id": job["track_id"],
                "error": str(e),
            })
    return results
