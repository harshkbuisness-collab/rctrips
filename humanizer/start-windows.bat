@echo off
cd /d "%~dp0"
where python >nul 2>nul || (echo Python is not installed. Install it from https://www.python.org/downloads/ and tick "Add Python to PATH". & pause & exit /b)
if not exist .venv ( echo First run: installing, please wait... & python -m venv .venv & .venv\Scripts\python -m pip install -q -r requirements.txt )
if not exist api_key.txt (
  set /p KEY=Paste your Claude API key ^(starts with sk-ant-^) and press Enter: 
  call echo %%KEY%%> api_key.txt
)
.venv\Scripts\python app.py
pause
