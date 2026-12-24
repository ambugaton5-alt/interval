@echo off
setlocal
node "%~dp0preview.cjs"
if errorlevel 1 (
  echo You can also open Interval-Beginners.html directly on this PC.
  pause
)
