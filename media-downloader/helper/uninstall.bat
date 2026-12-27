@echo off
title YouTube helper - remove
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'pythonw.exe' -and $_.CommandLine -like '*MediaDownloaderHelper*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }; Remove-Item ([Environment]::GetFolderPath('Startup') + '\Media Downloader Helper.lnk') -ErrorAction SilentlyContinue"
timeout /t 2 >nul
if exist "%LOCALAPPDATA%\MediaDownloaderHelper\helper.py" rmdir /s /q "%LOCALAPPDATA%\MediaDownloaderHelper"
echo The YouTube helper was removed.
pause
