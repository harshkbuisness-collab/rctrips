# RC Humanizer

Your own in-house version of an AI humanizer. Paste AI text, pick a tone, get natural human-sounding versions, and see which sentences still look AI-written.

Uses your **Claude subscription** through Claude Code on your computer. No API key and no extra cost; each rewrite counts toward your normal Claude usage limits.

## Setup (one time)

1. **Install Python** from https://www.python.org/downloads/ (3.11 or newer). On Windows, tick **"Add Python to PATH"** on the first install screen.
2. **Install the `claude` command.** The Claude Code desktop app alone does not add it, so do this once:
   - Windows: press the Windows key, type `PowerShell`, open it, paste this and press Enter:

```bash
irm https://claude.ai/install.ps1 | iex
```

   - Mac: open the **Terminal** app, paste this and press Enter:

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

3. **Sign in once.** Close and reopen PowerShell/Terminal, type `claude` and press Enter. Choose to log in with your **Claude account (subscription)** and finish in the browser. When you see the Claude prompt, type `/exit`.
4. **Download the code:** on GitHub open the `rctrips` repo, switch to branch `claude/vigilant-hypatia-52ftm6`, click **Code > Download ZIP**, unzip it, and open the `humanizer` folder.

## Run it (every time)

Double-click the launcher in the `humanizer` folder:
- Windows: `start-windows.bat` (if Windows shows "protected your PC", click **More info > Run anyway**).
- Mac: right-click `start-mac.command` > **Open** > **Open** (first time only).

The first run installs everything, including a free AI detector (5 to 10 minutes, about 1 GB download). After an update, it installs once more. Then your browser opens http://127.0.0.1:5000. Keep the black window open while you use it; close it to stop.

Optional: if you ever get an Anthropic API key, put it in a file named `api_key.txt` in this folder and the app will use it instead.

## Using it
- Paste text (20 to 3,000 words), choose tone, language, number of versions.
- **Standard**: one quick rewrite (a few seconds).
- **Enhanced** (recommended): rewrites each paragraph 3 ways, checks them with the local AI detector, keeps the most human one, and repeats up to 3 times. Takes about 20 to 60 seconds and uses more of your Claude usage.
- **Check AI patterns** scores any text for free (uses no Claude usage). Green = human, yellow = mixed, red = AI-like. Hover a paragraph to see why.

## Common errors
| Message | Fix |
|---|---|
| `pip is not recognized` | Reinstall Python with "Add to PATH" ticked, or use `python -m pip install -r requirements.txt` |
| `claude command was not found` | Do Setup step 2, then restart your computer |
| `Claude Code is not signed in` | Do Setup step 3 |
| Usage limit message | You hit your Claude subscription limit; wait until it resets |
| Page does not open | Make sure the terminal still shows the app running |

## Files
- `app.py` web server, `humanizer.py` Claude rewriting logic and prompts, `ai_detector.py` free local AI detector model, `detector.py` simple pattern checker, `static/index.html` the page, `FINDINGS.md` what we learned from writehuman.ai.

Note: the built-in detector is an open-source model, not the same as Turnitin, GPTZero or WriteHuman's checker, so their scores can differ. Commercial detectors (Turnitin, GPTZero, etc.) use their own models.
