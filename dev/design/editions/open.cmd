@echo off
setlocal
set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules;%NODE_PATH%"
node "%~dp0preview.cjs" %*
if errorlevel 1 exit /b 1
