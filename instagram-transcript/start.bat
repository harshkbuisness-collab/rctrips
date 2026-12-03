@echo off
cd /d "%~dp0"
if not exist venv\Scripts\python.exe (
  echo First-time setup. Please wait 3-5 minutes...
  python -m venv venv
  if errorlevel 1 ( echo Python is not installed. Install it first, then run this again. & pause & exit /b )
  venv\Scripts\python -m pip install -r requirements.txt
  if errorlevel 1 ( echo Setup failed. Send a screenshot of this window. & pause & exit /b )
)
echo Starting... then open http://localhost:5000 in your browser. Keep this window open while you use the tool.
venv\Scripts\python app.py
pause
