@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
title Interval - Check this PC
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Node is missing or too old. Install Node.js 22 or newer from nodejs.org.
  echo Double-click Check this PC again to check Chrome, the copy, port and sounds.
  pause
  exit /b 1
)
node "%~dp0tools\pc-check.cjs"
pause
