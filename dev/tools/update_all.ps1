# One-shot rebuild for Interval web artifacts + Windows Interval.exe desktop launcher.
# Usage: powershell -ExecutionPolicy Bypass -File dev/tools/update_all.ps1
$ErrorActionPreference = 'Stop'
$RootDir = (Resolve-Path (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) '..\..')).Path
Push-Location $RootDir
try {
  Write-Output '==> Rebuilding Interval bundles (Node + esbuild 0.25.12)...'
  node dev/tools/build_node.mjs build
  if ($LASTEXITCODE -ne 0) { throw "build_node.mjs build failed ($LASTEXITCODE)" }

  Write-Output '==> Checking deterministic build parity...'
  node dev/tools/build_node.mjs check
  if ($LASTEXITCODE -ne 0) { throw "build_node.mjs check failed ($LASTEXITCODE)" }

  Write-Output '==> Rebuilding Interval.exe...'
  & powershell -ExecutionPolicy Bypass -File (Join-Path $RootDir 'dev\tools\desktop\build_exe.ps1')
  if ($LASTEXITCODE -ne 0) { throw "build_exe.ps1 failed ($LASTEXITCODE)" }

  Write-Output '==> Done! Double-click Interval.exe to run and test the latest build.'
} finally {
  Pop-Location
}
