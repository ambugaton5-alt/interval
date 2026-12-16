@echo off
setlocal
pushd "%~dp0..\..\..\.."
if errorlevel 1 exit /b 1
set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules;%NODE_PATH%"
node dev\render\ink\scene\preview.cjs %*
set "result=%errorlevel%"
popd
if not "%result%"=="0" pause
exit /b %result%
