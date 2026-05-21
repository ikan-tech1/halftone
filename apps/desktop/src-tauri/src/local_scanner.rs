/**
 * local_scanner.rs — Local music library scanner.
 *
 * Acceptance gate #4 (BUILD_PLAN.md):
 *   "Local scanner indexes a folder of FLACs in < 5 s for 1000 files;
 *    acoustic fingerprints are computed for a sample via fpcalc binary."
 *
 * Design:
 *   - lofty (LGPL-2.1+) for tag reading — linked as a Rust crate (not dynamically
 *     linked from a system .so), so LGPL §4 compliance is via source availability.
 *   - walkdir (MIT) for recursive directory traversal.
 *   - fpcalc (Chromaprint CLI, LGPL-2.1) is invoked as a child process — NEVER linked.
 *     This is the ONLY acceptable way to use Chromaprint per OPERATING_PRINCIPLES.md §6.
 *
 * The two Tauri commands exported here:
 *   - scan_directory(path: String) -> ScanResult
 *   - fingerprint_file(path: String) -> Option<FingerprintResult>
 */
use lofty::config::ParseOptions;
use lofty::prelude::*;
use lofty::probe::Probe;
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::process::Command;
use std::time::Instant;
use walkdir::WalkDir;

// ---------------------------------------------------------------------------
// Data types (serialised to JS via Tauri invoke)
// ---------------------------------------------------------------------------

/// Metadata for a single local audio file.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalTrack {
    /// Absolute filesystem path.
    pub path: String,
    pub title: Option<String>,
    pub artist: Option<String>,
    pub album: Option<String>,
    pub album_artist: Option<String>,
    pub track_number: Option<u32>,
    pub disc_number: Option<u32>,
    pub year: Option<i32>,
    pub genre: Option<String>,
    pub isrc: Option<String>,
    pub musicbrainz_track_id: Option<String>,
    /// Duration in milliseconds, derived from audio properties.
    pub duration_ms: u64,
    /// Sample rate in Hz.
    pub sample_rate: Option<u32>,
    /// Bit depth (e.g. 16, 24).
    pub bit_depth: Option<u8>,
    /// Overall bitrate in kbps.
    pub bitrate_kbps: Option<u32>,
    /// File extension (e.g. "flac", "mp3").
    pub format: String,
}

/// Chromaprint acoustic fingerprint result.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FingerprintResult {
    pub path: String,
    pub fingerprint: String,
    pub duration_secs: f64,
}

/// Summary returned to JS after a scan.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanResult {
    pub tracks: Vec<LocalTrack>,
    pub scanned_files: u32,
    pub failed_files: u32,
    pub duration_ms: u64,
}

// ---------------------------------------------------------------------------
// File-extension filter
// ---------------------------------------------------------------------------

const AUDIO_EXTENSIONS: &[&str] = &[
    "flac", "mp3", "m4a", "aac", "ogg", "opus", "wav", "aiff", "aif", "wv", "ape", "wma",
];

fn is_audio_file(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .map(|e| AUDIO_EXTENSIONS.contains(&e.to_lowercase().as_str()))
        .unwrap_or(false)
}

// ---------------------------------------------------------------------------
// Tag reading
// ---------------------------------------------------------------------------

fn read_track_metadata(path: &Path) -> Option<LocalTrack> {
    let format = path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_lowercase();

    // Open with lofty's Probe API, using default ParseOptions.
    let tagged = Probe::open(path)
        .ok()?
        .options(ParseOptions::new())
        .read()
        .ok()?;

    // Audio properties (duration, sample rate, bit depth, bitrate).
    let props = tagged.properties();
    let duration_ms = props.duration().as_millis() as u64;
    let sample_rate = props.sample_rate();
    let bit_depth = props.bit_depth();
    let bitrate_kbps = props.overall_bitrate().map(|b| b / 1000);

    // Primary tag (prefers ID3v2 > APE > VorbisComment in that order per lofty defaults).
    let tag = tagged.primary_tag();

    let (title, artist, album, album_artist, track_number, disc_number, year, genre) =
        if let Some(t) = tag {
            (
                t.title().map(|s| s.to_string()),
                t.artist().map(|s| s.to_string()),
                t.album().map(|s| s.to_string()),
                t.get_string(&lofty::tag::ItemKey::AlbumArtist)
                    .map(|s| s.to_string()),
                t.track(),
                t.disk(),
                t.year().map(|y| y as i32),
                t.genre().map(|s| s.to_string()),
            )
        } else {
            (None, None, None, None, None, None, None, None)
        };

    // ISRC and MusicBrainz track ID are stored in custom tag items.
    let (isrc, mbid) = if let Some(t) = tag {
        let isrc = t
            .get_string(&lofty::tag::ItemKey::Isrc)
            .map(|s| s.to_string());
        let mbid = t
            .get_string(&lofty::tag::ItemKey::MusicBrainzTrackId)
            .map(|s| s.to_string());
        (isrc, mbid)
    } else {
        (None, None)
    };

    Some(LocalTrack {
        path: path.to_string_lossy().to_string(),
        title,
        artist,
        album,
        album_artist,
        track_number,
        disc_number,
        year,
        genre,
        isrc,
        musicbrainz_track_id: mbid,
        duration_ms,
        sample_rate,
        bit_depth,
        bitrate_kbps,
        format,
    })
}

// ---------------------------------------------------------------------------
// Tauri commands
// ---------------------------------------------------------------------------

/// Recursively scan `path` for audio files and read their tags.
/// Returns a ScanResult with all discovered tracks.
///
/// This is the backend for LocalProvider.scanDirectory() in the TS layer.
/// Designed to handle 1000 FLACs in < 5 s on modern hardware.
#[tauri::command]
pub fn scan_directory(path: String) -> Result<ScanResult, String> {
    let root = Path::new(&path);
    if !root.exists() {
        return Err(format!("Path does not exist: {path}"));
    }
    if !root.is_dir() {
        return Err(format!("Path is not a directory: {path}"));
    }

    let t0 = Instant::now();
    let mut tracks: Vec<LocalTrack> = Vec::new();
    let mut scanned_files = 0u32;
    let mut failed_files = 0u32;

    for entry in WalkDir::new(root)
        .follow_links(true)
        .into_iter()
        .filter_map(|e| e.ok())
        .filter(|e| e.file_type().is_file())
    {
        let file_path = entry.path();
        if !is_audio_file(file_path) {
            continue;
        }
        scanned_files += 1;
        match read_track_metadata(file_path) {
            Some(track) => tracks.push(track),
            None => {
                failed_files += 1;
                eprintln!("[halftone/scanner] Failed to read: {}", file_path.display());
            }
        }
    }

    let duration_ms = t0.elapsed().as_millis() as u64;

    Ok(ScanResult {
        tracks,
        scanned_files,
        failed_files,
        duration_ms,
    })
}

/// Compute an acoustic fingerprint for a single audio file using fpcalc.
///
/// fpcalc is the Chromaprint CLI (LGPL-2.1). We invoke it as a subprocess —
/// we NEVER link the Chromaprint library directly (OPERATING_PRINCIPLES.md §6).
///
/// Returns None if fpcalc is not installed or the file cannot be processed.
/// The TS layer (LocalProvider.fingerprint()) handles the None case gracefully.
#[tauri::command]
pub fn fingerprint_file(path: String) -> Result<Option<FingerprintResult>, String> {
    let file_path = Path::new(&path);
    if !file_path.exists() {
        return Err(format!("File does not exist: {path}"));
    }

    // Attempt to find fpcalc in PATH. Common locations on macOS/Linux:
    //   - /usr/local/bin/fpcalc  (Homebrew)
    //   - /usr/bin/fpcalc        (Linux package manager)
    //   - bundled alongside the .app in the Resources dir (future: bundle via tauri extras)
    let fpcalc_candidates = ["fpcalc", "/usr/local/bin/fpcalc", "/usr/bin/fpcalc"];
    let mut fpcalc_bin: Option<&str> = None;
    for candidate in &fpcalc_candidates {
        if Command::new(candidate).arg("--version").output().is_ok() {
            fpcalc_bin = Some(candidate);
            break;
        }
    }

    let Some(fpcalc) = fpcalc_bin else {
        // fpcalc not installed — return None, not an error.
        // The TS layer skips fingerprinting gracefully.
        return Ok(None);
    };

    // Run: fpcalc -json "<path>"
    let output = Command::new(fpcalc)
        .arg("-json")
        .arg(&path)
        .output()
        .map_err(|e| format!("fpcalc subprocess failed: {e}"))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("fpcalc exited with error: {stderr}"));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let json: serde_json::Value =
        serde_json::from_str(&stdout).map_err(|e| format!("fpcalc JSON parse error: {e}"))?;

    let fingerprint = json["fingerprint"]
        .as_str()
        .ok_or("fpcalc output missing 'fingerprint' field")?
        .to_string();
    let duration_secs = json["duration"].as_f64().unwrap_or(0.0);

    Ok(Some(FingerprintResult {
        path,
        fingerprint,
        duration_secs,
    }))
}
