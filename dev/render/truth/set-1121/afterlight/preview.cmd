@echo off
setlocal
if not defined NODE_PATH set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
node "%~dp0preview.cjs" %*
if errorlevel 1 pause
