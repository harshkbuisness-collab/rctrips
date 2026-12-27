# YouTube Transcript Downloader (Chrome extension)

Adds a **⬇ Transcript | SRT** button on every YouTube video and Short.
One click downloads the transcript in the language spoken in the video, never a translation if the original exists.

- **⬇ Transcript**: clean text file (`.txt`)
- **SRT**: subtitle file with timings (`.srt`)

No account, API key or server. Works in Chrome, Edge and Brave.

## Install

1. Download `youtube-transcript-downloader.zip`, right-click it and choose **Extract All**.
2. Open Chrome, type `chrome://extensions` in the address bar and press Enter.
3. Turn on **Developer mode** (top-right switch).
4. Click **Load unpacked** (top-left) and choose the extracted folder that has `manifest.json` in it.
5. Open YouTube (refresh it if it was already open) and play any video. Move the mouse over the video: the button is at the top right.

Do not delete or move the folder afterwards; Chrome loads the extension from it.

## Common problems

| Problem | Fix |
|---|---|
| "Manifest file is missing" | You chose the outer folder. Open it and choose the one with `manifest.json` directly inside. |
| Button not visible | Refresh the YouTube page and move the mouse over the video. |
| "This video has no captions" | YouTube has no captions for it (often music, very new uploads or live streams), so there is nothing to download. |
| "YouTube did not return the transcript" | Refresh, let the video play a few seconds (wait for ads to end), then click again. |

## Test

`LC_ALL=C.UTF-8 node test/test.js` (needs Playwright) runs the extension in Chromium against a simulated YouTube page.
