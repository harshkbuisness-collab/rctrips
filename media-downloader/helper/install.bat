@echo off
setlocal
title YouTube helper - install
set "DIR=%LOCALAPPDATA%\MediaDownloaderHelper"
set "PY="
py -3 -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>&1 && set "PY=py -3"
if not defined PY python -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>&1 && set "PY=python"
if not defined PY goto nopython

echo Installing the YouTube helper. This takes 2 to 5 minutes. Please wait...
if not exist "%DIR%" mkdir "%DIR%"
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'pythonw.exe' -and $_.CommandLine -like '*MediaDownloaderHelper*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" >nul 2>&1
copy /y "%~dp0helper.py" "%DIR%\helper.py" >nul || goto failed
if not exist "%DIR%\venv\Scripts\python.exe" %PY% -m venv "%DIR%\venv" || goto failed
"%DIR%\venv\Scripts\python.exe" -m pip install --disable-pip-version-check -q -U "yt-dlp[default]" imageio-ffmpeg deno || goto failed

rem Start automatically with Windows, without a window
powershell -NoProfile -Command "$s = (New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Startup') + '\Media Downloader Helper.lnk'); $s.TargetPath = $env:DIR + '\venv\Scripts\pythonw.exe'; $s.Arguments = [char]34 + $env:DIR + '\helper.py' + [char]34; $s.WorkingDirectory = $env:DIR; $s.Save()" || goto failed
start "" "%DIR%\venv\Scripts\pythonw.exe" "%DIR%\helper.py"
echo.
echo DONE. The helper is running. Go back to YouTube and click Video or MP3.
echo You can close this window.
pause
exit /b 0

:nopython
echo Python is not installed (version 3.10 or newer is needed).
echo 1. Open https://www.python.org/downloads/ and install Python.
echo 2. In the installer, tick "Add python.exe to PATH".
echo 3. Then double-click install.bat again.
start https://www.python.org/downloads/
pause
exit /b 1

:failed
echo.
echo Installation FAILED. Send a screenshot of this window.
pause
exit /b 1
