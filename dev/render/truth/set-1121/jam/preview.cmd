@echo off
setlocal
pushd "%~dp0..\..\..\..\.."
if errorlevel 1 exit /b 1
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright" set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules;%NODE_PATH%"
node dev\render\truth\set-1121\jam\preview.cjs %*
set "result=%errorlevel%"
popd
exit /b %result%
