# Builds Reference.exe with the compiler that ships in Windows. The D3D12 bindings and dxcompiler come from ../../dxr-prototype.
$ErrorActionPreference = 'Stop'; $here = Split-Path -Parent $MyInvocation.MyCommand.Path; $proto = Join-Path $here '..\..\dxr-prototype'
foreach ($d in 'dxcompiler.dll', 'dxil.dll') { if (-not (Test-Path (Join-Path $here $d))) { Copy-Item (Join-Path $proto $d) $here } }
& C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /platform:x64 /unsafe /optimize+ /target:exe "/out:$here\Reference.exe" /r:System.Drawing.dll "$here\Reference.cs" "$proto\src\D3D12Native.cs"
if ($LASTEXITCODE) { throw 'Build failed' }
