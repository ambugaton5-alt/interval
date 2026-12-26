@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
title Interval, one neck
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Node is missing or too old. Install Node.js 22 or newer from nodejs.org.
  echo Double-click One neck again after installing Node.
  pause
  exit /b 1
)
echo Close Interval first: this page borrows its address so that your songs are on the shelf.
echo Leave this window open while you play. Close it to stop.
node "%~dp0serve.mjs" --open
echo The page server stopped.
pause
