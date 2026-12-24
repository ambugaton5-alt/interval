@echo off
setlocal
cd /d "%~dp0"
node launch.mjs --probe
if not errorlevel 1 (
  set INTERVAL_HOST_CHECK=1
  node --test verify.mjs
)
pause
