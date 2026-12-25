@echo off
title Interval, one neck
cd /d "%~dp0..\..\.."
echo Close Interval first: this page borrows its address so that your songs are on the shelf.
echo Leave this window open while you play. Close it to stop.
node dev\render\face\serve.mjs --open
if errorlevel 1 pause
