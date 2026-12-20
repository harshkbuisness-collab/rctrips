# RC Humanizer

Your own in-house version of an AI humanizer. Paste AI text, pick a tone, get natural human-sounding versions, and see which sentences still look AI-written.

Uses Claude (model `claude-opus-5-5`). You pay Anthropic per use; there is no monthly plan.

## Setup (one time)

1. **Install Python.** Go to https://www.python.org/downloads/ and install Python 3.11 or newer. On Windows, tick **"Add Python to PATH"** on the first screen.
2. **Get the code.** On GitHub open the `rctrips` repo, switch to branch `claude/vigilant-hypatia-52ftm6`, click **Code > Download ZIP**, and unzip it. Open the `humanizer` folder.
3. **Get a Claude API key.** Go to https://console.anthropic.com, sign in, add billing credit, then **API Keys > Create Key**. Copy the key (starts with `sk-ant-`).
4. **Open a terminal in the `humanizer` folder.**
   - Windows: open the folder, click the address bar, type `cmd`, press Enter.
   - Mac: right-click the folder > **New Terminal at Folder**.
5. **Install the libraries** (type and press Enter):

```bash
pip install -r requirements.txt
```

## Run it (every time)

1. In the terminal, set your key.
   - Windows:

```bash
set ANTHROPIC_API_KEY=sk-ant-your-key-here
```

   - Mac:

```bash
export ANTHROPIC_API_KEY=sk-ant-your-key-here
```

2. Start the app:

```bash
python app.py
```

3. Open http://127.0.0.1:5000 in your browser. Keep the terminal open while you use it. Press `Ctrl+C` in the terminal to stop.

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
