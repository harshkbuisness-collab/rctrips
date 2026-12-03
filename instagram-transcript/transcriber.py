"""Core: download Instagram Reel audio with yt-dlp, transcribe locally with faster-whisper."""
import os
import re
import tempfile
from functools import lru_cache

import yt_dlp
from faster_whisper import WhisperModel

IG_URL = re.compile(r"^https?://(www\.)?instagram\.com/(reel|reels|p|tv)/[\w-]+", re.I)
MODEL_SIZE = os.getenv("WHISPER_MODEL", "small")  # tiny/base/small/medium/large-v3
DEVICE = os.getenv("WHISPER_DEVICE", "cpu")  # "cuda" only if NVIDIA CUDA 12 + cuDNN are installed
COOKIES = os.getenv("IG_COOKIES")  # optional cookies.txt for private/rate-limited reels


@lru_cache(maxsize=1)
def get_model(device: str = DEVICE):
    return WhisperModel(MODEL_SIZE, device=device, compute_type="int8")


def download_audio(url: str, outdir: str) -> tuple[str, dict]:
    if not IG_URL.match(url.strip()):
        raise ValueError("Not a valid Instagram Reel/post URL")
    opts = {
        "format": "bestaudio/best",
        "outtmpl": os.path.join(outdir, "%(id)s.%(ext)s"),
        "quiet": True,
        "noplaylist": True,
        "postprocessors": [{"key": "FFmpegExtractAudio", "preferredcodec": "mp3"}],
    }
    if COOKIES:
        opts["cookiefile"] = COOKIES
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(url.strip(), download=True)
    path = os.path.join(outdir, f"{info['id']}.mp3")
    meta = {k: info.get(k) for k in ("id", "uploader", "description", "duration", "webpage_url")}
    return path, meta


def transcribe_file(path: str, language: str | None = None, translate: bool = False) -> dict:
    kwargs = dict(language=language or None, task="translate" if translate else "transcribe", vad_filter=True)
    try:
        segments, info = get_model().transcribe(path, **kwargs)
        segments = list(segments)
    except RuntimeError as e:  # GPU libraries missing -> fall back to CPU
        if not any(k in str(e).lower() for k in ("cublas", "cudnn", "cuda")):
            raise
        segments, info = get_model("cpu").transcribe(path, **kwargs)
        segments = list(segments)
    segs = [{"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()} for s in segments]
    return {"language": info.language, "text": " ".join(s["text"] for s in segs), "segments": segs}


def transcribe_url(url: str, language: str | None = None, translate: bool = False) -> dict:
    with tempfile.TemporaryDirectory() as d:
        path, meta = download_audio(url, d)
        result = transcribe_file(path, language, translate)
    return {**meta, **result}


def to_srt(segments: list[dict]) -> str:
    def ts(t):
        h, r = divmod(t, 3600); m, s = divmod(r, 60)
        return f"{int(h):02}:{int(m):02}:{int(s):02},{int((s % 1) * 1000):03}"
    return "\n".join(f"{i}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n" for i, s in enumerate(segments, 1))
