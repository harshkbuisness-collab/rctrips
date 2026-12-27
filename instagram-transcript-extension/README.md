# Instagram Transcript Downloader (Chrome extension)

Adds a pink button on Instagram:

- On a Reel: **⬇ Transcript** (text) and **SRT** (subtitles with timings)
- On a profile: **⬇ All Reels transcripts (1 file)**, one `.txt` with the title (first caption line), views, link, language and transcript of every Reel

Instagram has no transcripts to download, so the extension listens to each Reel's sound and writes the text itself,
using the free Whisper speech model inside Chrome. No account, API key or server; the sound never leaves your computer.

## Install

1. Right-click `instagram-transcript-extension.zip` and choose **Extract All**.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the folder that has `manifest.json` directly inside.
4. Log in to instagram.com, refresh it, and open a Reel or a profile. The button is at the bottom right.

The first use downloads the speech model once (about 0.6 to 1.1 GB for Best, 0.25 to 0.5 GB for Fast).
Do not move or delete the folder afterwards.

## Settings (click the extension's icon in the toolbar)

- **Language**: automatic, or choose one. Hindi and Urdu speech are both written in Hindi unless you choose Urdu.
- **Quality**: Best or Fast.
- **Run on**: choose *Processor only* if the text is garbage or it gets stuck.

## Good to know

- Keep the Instagram tab open during a full profile. **Stop & save** gives you what is ready; running it again continues, because finished Reels are remembered.
- The Reel list is read slowly on purpose. Reading very many profiles in one day can make Instagram limit your account.
- Machine-made transcripts contain mistakes, mostly in names, slang and Reels with loud music.

## Test

`LC_ALL=C.UTF-8 node test/test.js <folder with hi.mp4 en.mp4 music.mp4> fast` (needs Playwright).
`vendor/` is not in the repository: run `sh get-vendor.sh` once to download it. It holds [transformers.js](https://github.com/huggingface/transformers.js) 4.3.2 (Apache-2.0) and ONNX Runtime Web (MIT).
