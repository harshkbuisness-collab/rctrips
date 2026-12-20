#!/bin/bash
cd "$(dirname "$0")"
command -v python3 >/dev/null || { echo "Python is not installed. Install it from https://www.python.org/downloads/"; read -r; exit 1; }
if [ ! -d .venv ]; then echo "First run: installing, please wait..."; python3 -m venv .venv && .venv/bin/pip install -q -r requirements.txt; fi
if [ ! -f api_key.txt ]; then read -r -p "Paste your Claude API key (starts with sk-ant-) and press Enter: " KEY; echo "$KEY" > api_key.txt; fi
.venv/bin/python app.py
