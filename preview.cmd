@echo off
setlocal
cd /d "%~dp0"
where python.exe >nul 2>&1
if errorlevel 1 (
  echo Install Python 3.12+ and Node.js 20+ first. See README.md.
  goto :failed
)
if not exist ".venv\Scripts\python.exe" goto :setup
if not exist "node_modules\esbuild\package.json" goto :setup
goto :preview

:setup
python -X utf8 studio.py setup
if errorlevel 1 goto :failed

:preview
python -X utf8 studio.py preview chishui
if errorlevel 1 goto :failed
start "" "%CD%\out\chishui\index.html"
exit /b 0

:failed
pause
exit /b 1
