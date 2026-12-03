# Instagram Reel Transcript (self-hosted)

Paste an Instagram Reel URL and get the transcript. Runs on your own machine: no limits, no paid API.

How it works: `yt-dlp` downloads the reel's audio, `faster-whisper` (OpenAI Whisper, local) transcribes it.

## Setup
Needs Python 3.10+ and ffmpeg.
```
pip install -r requirements.txt
python app.py            # open http://localhost:5000
```
Batch / CLI:
```
python cli.py https://www.instagram.com/reel/XXXX/ https://www.instagram.com/reel/YYYY/ --srt
```
API: `POST /api/transcribe` with JSON `{"url": "...", "language": "hi", "translate": false, "format": "srt"}`.

## Options (environment variables)
- `WHISPER_MODEL`: `tiny`, `base`, `small` (default), `medium`, `large-v3`. Bigger = more accurate, slower. Use `medium`/`large-v3` for Hindi.
- `IG_COOKIES`: path to a cookies.txt exported from your logged-in browser. Needed if Instagram blocks anonymous downloads or for reels you can only see when logged in.

Use it for reels you have the right to use.
