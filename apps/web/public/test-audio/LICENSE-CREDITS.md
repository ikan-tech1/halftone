# Test Audio Credits

## test-track.mp3

**Type:** Synthetically generated audio test tone  
**Duration:** 30 seconds  
**Format:** MP3, 128 kbps, 44100 Hz, mono  
**License:** Public Domain (original authorship, no rights reserved)

**Generation command:**

```
ffmpeg -f lavfi -i "sine=frequency=220:duration=30" \
       -f lavfi -i "sine=frequency=440:duration=30" \
       -f lavfi -i "sine=frequency=880:duration=30" \
       -filter_complex "[0][1][2]amix=inputs=3:weights=0.5 0.3 0.2,volume=0.7" \
       -ar 44100 -ac 1 -b:a 128k test-track.mp3
```

This file was generated programmatically from sine-wave oscillators using FFmpeg's
`lavfi` (libavfilter virtual input device). The resulting audio contains:

- 220 Hz sine wave (bass A)
- 440 Hz sine wave (concert A)
- 880 Hz sine wave (treble A)

No third-party audio samples, recordings, or copyrighted material was used.
This file is entirely original and is dedicated to the public domain under
[CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).

**Purpose:** Used exclusively as an in-tree CORS-clean audio source for
automated Playwright tests and local development. Not shipped in production.
