@echo off
title Interval, timing the study light
cd /d "%~dp0..\..\.."
echo A window as large as the screen will open for a few minutes. Leave the mouse alone until it closes.
echo Close games and videos first: they share the graphics card.
node dev\render\face\tools\lamptime.cjs
pause
