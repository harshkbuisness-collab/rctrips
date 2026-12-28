# Media & Transcript Downloader (Chrome extension)

| Page | Buttons | Result |
|---|---|---|
| YouTube video or Short | **Transcript, SRT, Video, MP3** (on the video, top right) | that video |
| YouTube channel: Shorts, Videos or Live tab | **All … transcripts** (red, bottom right) | one `.txt` with title, views, link, transcript of every video |
| YouTube search results, or an open playlist | **Details … (Excel)** (red, bottom right) | `.csv` with title, channel, views, age, length and link of every video (search: up to 300) |
| Instagram home feed | **Download** (pink, on every post) | every photo and video of that post |
| Instagram Reel or post | **Transcript, SRT, Video / Photos, MP3** (pink, bottom right) | that post; a carousel saves every photo and video |
| Instagram profile | **All Reels transcripts** (pink, bottom right) | one `.txt` for every Reel |
| Pinterest pin | **Download, MP3** (pink, bottom right) | photo, video or every page of the pin |

Everything runs on your own computer. No account, API key or server.

## Install the extension

1. Right-click `media-downloader.zip` and choose **Extract All**.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the folder that has `manifest.json` directly inside.
4. Refresh YouTube, Instagram and Pinterest. Log in to Instagram.

## Install the YouTube helper (only for YouTube Video and MP3)

1. Install [Python](https://www.python.org/downloads/) 3.10 or newer if you do not have it. Tick **Add python.exe to PATH**.
2. Open the `helper` folder and double-click `install.bat`. Wait for **DONE**.

The helper is a small program (`helper.py`) around [yt-dlp](https://github.com/yt-dlp/yt-dlp). It starts with Windows without a window,
listens only on this computer, answers only the extension, and keeps yt-dlp up to date. `uninstall.bat` removes it.
Files go to your Downloads folder. Click a running download again to cancel it.

## Settings (click the extension's icon)

YouTube video quality; and for Instagram transcripts: language, Best or Fast, graphics card or processor only.
Hindi and Urdu speech are both written in Hindi unless you choose Urdu.

## Good to know

- YouTube transcripts are YouTube's own captions. Instagram has none, so the extension writes the text itself with the Whisper speech model
  (downloaded once: up to 1.1 GB for Best, 0.5 GB for Fast). Expect mistakes in names, slang and loud music.
- During a full channel or profile keep the tab open and in front. **Stop & save** gives you what is ready.
- Reading very many Instagram profiles in one day can make Instagram limit your account.
- Download only what you own or have permission to use; the sites' terms restrict downloading.

## Development

`vendor/` is not in the repository: run `sh get-vendor.sh` once. It holds transformers.js (Apache-2.0), ONNX Runtime Web (MIT) and lamejs (LGPL-3.0).
Tests are in `test/`; each file starts with how to run it. Set `LC_ALL=C.UTF-8`.
