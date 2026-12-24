# Builds Window.exe. WebView2Loader.dll is Microsoft's own signed copy, already installed on this PC. A release would take it from the official package.
$ErrorActionPreference = 'Stop'; $here = Split-Path -Parent $MyInvocation.MyCommand.Path; $proto = Join-Path $here '..\..\dxr-prototype'
foreach ($d in 'dxcompiler.dll', 'dxil.dll') { if (-not (Test-Path (Join-Path $here $d))) { Copy-Item (Join-Path $proto $d) $here } }
$loader = Join-Path $here 'WebView2Loader.dll'
if (-not (Test-Path $loader)) {
  $from = 'C:\Program Files\Common Files\Adobe\Microsoft\EdgeWebView\WebView2Loader.dll'; $s = Get-AuthenticodeSignature $from
  if ($s.Status -ne 'Valid' -or $s.SignerCertificate.Subject -notmatch 'O=Microsoft Corporation') { throw 'Loader is not signed by Microsoft' }
  Copy-Item $from $loader
}
& C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /platform:x64 /unsafe /optimize+ /target:exe "/out:$here\Window.exe" /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Core.dll "$here\Window.cs" "$proto\src\D3D12Native.cs"
if ($LASTEXITCODE) { throw 'Build failed' }
