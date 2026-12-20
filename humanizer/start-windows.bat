@echo off
cd /d "%~dp0"
where python >nul 2>nul || (echo Python is not installed. Install it from https://www.python.org/downloads/ and tick "Add Python to PATH". & pause & exit /b)
where claude >nul 2>nul || (echo The "claude" command was not found. See README section "Install the claude command". & pause & exit /b)
if not exist .venv ( echo First run: installing, please wait... & python -m venv .venv & .venv\Scripts\python -m pip install -q -r requirements.txt )
.venv\Scripts\python app.py
pause
