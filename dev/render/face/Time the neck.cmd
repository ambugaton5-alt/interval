@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
title Interval - Time the neck
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo No timing yet. Install Node.js 22 or newer, then double-click again.
) else (
  node "%~dp0tools\measure.cjs"
)
pause
