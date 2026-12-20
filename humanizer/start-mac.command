#!/bin/bash
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:$PATH"
command -v python3 >/dev/null || { echo "Python is not installed. Install it from https://www.python.org/downloads/"; read -r; exit 1; }
command -v claude >/dev/null || { echo "The 'claude' command was not found. See README section 'Install the claude command'."; read -r; exit 1; }
if [ ! -f .venv/ready2.txt ]; then
  echo "Installing or updating. First time this takes 5 to 10 minutes, please wait..."
  [ -d .venv ] || python3 -m venv .venv
  .venv/bin/pip install -q --upgrade pip && .venv/bin/pip install -q torch && .venv/bin/pip install -q -r requirements.txt && echo ok > .venv/ready2.txt
fi
.venv/bin/python app.py
