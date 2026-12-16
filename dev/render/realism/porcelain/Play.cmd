@echo off
setlocal
pushd "%~dp0..\..\..\.."
if errorlevel 1 exit /b 1
set "runtime=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node"
if exist "%runtime%\node_modules\playwright" set "NODE_PATH=%runtime%\node_modules;%NODE_PATH%"
if exist "%runtime%\bin\node.exe" set "PATH=%runtime%\bin;%PATH%"
node dev\render\realism\porcelain\preview.cjs %*
set "result=%errorlevel%"
popd
if not "%result%"=="0" if /i not "%~1"=="--check" if /i not "%~2"=="--check" pause
exit /b %result%
