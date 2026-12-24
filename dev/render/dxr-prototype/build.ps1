# Builds IntervalDXR.exe using Windows' built-in .NET Framework 4.x x64 csc.exe
# Usage: powershell -ExecutionPolicy Bypass -File dev/render/dxr-prototype/build.ps1
$ErrorActionPreference = 'Stop'
$Dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$OutExe = Join-Path $Dir 'IntervalDXR.exe'

$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
  throw "Could not locate x64 .NET Framework csc.exe at $csc"
}

# Copy dxcompiler.dll + dxil.dll next to IntervalDXR.exe if missing
$dxcSources = @(
  '%USERPROFILE%\AppData\Local\Programs\antigravity',
  'C:\Program Files (x86)\Microsoft\EdgeWebView\Application\159.0.4402.55'
)
foreach ($dll in @('dxcompiler.dll', 'dxil.dll')) {
  $dst = Join-Path $Dir $dll
  if (-not (Test-Path $dst)) {
    foreach ($srcDir in $dxcSources) {
      $cand = Join-Path $srcDir $dll
      if (Test-Path $cand) {
        Copy-Item $cand $dst -Force
        Write-Output "Copied $dll from $srcDir"
        break
      }
    }
  }
}

$csFiles = Get-ChildItem (Join-Path $Dir 'src') -Filter '*.cs' | ForEach-Object { $_.FullName }
if (-not $csFiles.Count) { throw 'No .cs files found in src/' }

& $csc /nologo /platform:x64 /unsafe /optimize+ /target:exe "/out:$OutExe" `
  /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll `
  $csFiles

if ($LASTEXITCODE -ne 0) {
  throw "csc.exe failed with exit code $LASTEXITCODE"
}

$info = Get-Item $OutExe
Write-Output ("Built " + $info.FullName + " (" + $info.Length + " bytes)")
