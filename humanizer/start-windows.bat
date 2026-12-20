@echo off
cd /d "%~dp0"
where python >nul 2>nul || (echo Python is not installed. Install it from https://www.python.org/downloads/ and tick "Add Python to PATH". & pause & exit /b)
where claude >nul 2>nul || (echo The "claude" command was not found. See README section "Install the claude command". & pause & exit /b)
if not exist .venv\ready2.txt (
  echo Installing or updating. First time this takes 5 to 10 minutes, please wait...
  if not exist .venv python -m venv .venv
  .venv\Scripts\python -m pip install -q --upgrade pip
  .venv\Scripts\python -m pip install -q torch --index-url https://download.pytorch.org/whl/cpu
  .venv\Scripts\python -m pip install -q -r requirements.txt && echo ok> .venv\ready2.txt
)
.venv\Scripts\python app.py
pause
