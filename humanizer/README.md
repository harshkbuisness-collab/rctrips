# RC Humanizer

Your own in-house version of an AI humanizer. Paste AI text, pick a tone, get natural human-sounding versions, and see which sentences still look AI-written.

Uses Claude (model `claude-opus-5-5`). You pay Anthropic per use; there is no monthly plan.

## Setup and run (easy way)

1. **Install Python** from https://www.python.org/downloads/ (3.11 or newer). On Windows, tick **"Add Python to PATH"** on the first install screen.
2. **Get a Claude API key:** go to https://console.anthropic.com, sign in, add billing credit, then **API Keys > Create Key**. Copy it (starts with `sk-ant-`).
3. **Download the code:** on GitHub open the `rctrips` repo, switch to branch `claude/vigilant-hypatia-52ftm6`, click **Code > Download ZIP**, unzip it, and open the `humanizer` folder.
4. **Double-click the launcher:**
   - Windows: `start-windows.bat` (if Windows shows "protected your PC", click **More info > Run anyway**).
   - Mac: right-click `start-mac.command` > **Open** > **Open** (first time only, because it is downloaded).
5. First time only: wait for the install to finish, then paste your API key when asked and press Enter. It is saved in `api_key.txt` in the same folder, so you are not asked again.
6. Your browser opens the app at http://127.0.0.1:5000. Keep the black window open while you use it; close it to stop.

Next time, just double-click the launcher again.

To change the key later, delete `api_key.txt` and run the launcher again. Never share or upload that file.

## Using it
- Paste text (20 to 3,000 words), choose tone, language, number of versions.
- Tick **Enhanced** for the best quality (2 passes, slower, about 2x cost).
- **Check AI patterns** scores your text for free (no API cost). Green = human, yellow = mixed, red = AI-like. Hover a sentence to see why.

## Common errors
| Message | Fix |
|---|---|
| `pip is not recognized` | Reinstall Python with "Add to PATH" ticked, or use `python -m pip install -r requirements.txt` |
| `API key missing or wrong` | Repeat Run step 1 in the same terminal window, check the key has no spaces |
| `Rate limited` | Wait a minute |
| Page does not open | Make sure the terminal still shows the app running |

## Files
- `app.py` web server, `humanizer.py` Claude rewriting logic and prompts, `detector.py` free AI-pattern checker, `static/index.html` the page, `FINDINGS.md` what we learned from writehuman.ai.

Note: the built-in checker is a guide, not a guarantee. Commercial detectors (Turnitin, GPTZero, etc.) use their own models.
