@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>nul && (py upload.py & goto end)
where python >nul 2>nul && (python upload.py & goto end)
echo Python is not installed. Opening Microsoft Store...
start ms-windows-store://search/?query=python
pause
:end
