@echo off
title Interval, getting ready
cd /d "%~dp0..\..\.."
where node >nul 2>nul || (echo Node is not installed, or this window cannot find it. & pause & exit /b 1)
node dev\render\face\tools\ready.mjs
echo.
pause
