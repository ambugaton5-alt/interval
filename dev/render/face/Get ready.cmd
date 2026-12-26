@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
title Interval, getting ready
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Node is missing or too old. Install Node.js 22 or newer from nodejs.org.
  echo Double-click Get ready again after installing Node.
  pause
  exit /b 1
)
node "%~dp0tools\ready.mjs"
echo.
pause
