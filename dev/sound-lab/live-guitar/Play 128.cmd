@echo off
setlocal
cd /d "%~dp0"
node launch.mjs --128
if errorlevel 1 pause
