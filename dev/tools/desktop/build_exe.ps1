# Builds Interval.exe at the repository root (plus custom Folio .ico) using Windows' built-in .NET csc.exe.
# Usage: powershell -ExecutionPolicy Bypass -File dev/tools/desktop/build_exe.ps1
$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = (Resolve-Path (Join-Path $ScriptDir '..\..\..')).Path
$SrcCs = Join-Path $ScriptDir 'IntervalLauncher.cs'
$IcoPath = Join-Path $ScriptDir 'interval.ico'
$OutExe = Join-Path $RootDir 'Interval.exe'

# 1. Generate a crisp 64x64 Folio-styled Interval icon (warm paper + ink music stand + vermilion root accent)
Add-Type -AssemblyName System.Drawing
$size = 64
$bmp = New-Object System.Drawing.Bitmap($size, $size)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.Clear([System.Drawing.Color]::Transparent)

# Warm paper card (#F6F4EE) with rounded corners and subtle ink border (#24221E)
$paperBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 246, 244, 238))
$inkColor = [System.Drawing.Color]::FromArgb(255, 36, 34, 30)
$accentColor = [System.Drawing.Color]::FromArgb(255, 194, 64, 42)
$inkPen = New-Object System.Drawing.Pen($inkColor, 3.0)
$inkPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$inkPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$inkPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$r = 12
$rect = New-Object System.Drawing.Rectangle(3, 3, 58, 58)
$path.AddArc($rect.X, $rect.Y, $r * 2, $r * 2, 180, 90)
$path.AddArc($rect.Right - $r * 2, $rect.Y, $r * 2, $r * 2, 270, 90)
$path.AddArc($rect.Right - $r * 2, $rect.Bottom - $r * 2, $r * 2, $r * 2, 0, 90)
$path.AddArc($rect.X, $rect.Bottom - $r * 2, $r * 2, $r * 2, 90, 90)
$path.CloseFigure()
$g.FillPath($paperBrush, $path)
$borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 217, 213, 203), 2.0)
$g.DrawPath($borderPen, $path)

# Music stand desk filled in ink with two paper staff lines, mast & tripod feet
$inkBrush = New-Object System.Drawing.SolidBrush($inkColor)
$deskPts = @(
  (New-Object System.Drawing.PointF(15, 13)),
  (New-Object System.Drawing.PointF(49, 13)),
  (New-Object System.Drawing.PointF(46, 33)),
  (New-Object System.Drawing.PointF(18, 33))
)
$g.FillPolygon($inkBrush, $deskPts)
$staffPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 253, 251, 246), 2.4)
$staffPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$staffPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$g.DrawLine($staffPen, 23, 20, 41, 20)
$g.DrawLine($staffPen, 24, 26, 40, 26)
# Vermilion tonic square accent on desk corner
$accBrush = New-Object System.Drawing.SolidBrush($accentColor)
$g.FillRectangle($accBrush, 20, 17, 6, 6)
# Lip, mast & tripod feet
$g.DrawLine($inkPen, 16, 34, 48, 34)
$g.DrawLine($inkPen, 32, 34, 32, 48)
$g.DrawLine($inkPen, 32, 48, 21, 54)
$g.DrawLine($inkPen, 32, 48, 43, 54)
$g.DrawLine($inkPen, 32, 48, 32, 55)

# Save PNG inside standard ICO container (Vista+ PNG-in-ICO format, crisp at all DPIs)
$pngStream = New-Object System.IO.MemoryStream
$bmp.Save($pngStream, [System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $pngStream.ToArray()
$icoStream = New-Object System.IO.FileStream($IcoPath, [System.IO.FileMode]::Create)
$bw = New-Object System.IO.BinaryWriter($icoStream)
$bw.Write([UInt16]0) # reserved
$bw.Write([UInt16]1) # type: ICO
$bw.Write([UInt16]1) # count: 1
$bw.Write([Byte]64)  # width
$bw.Write([Byte]64)  # height
$bw.Write([Byte]0)   # colors
$bw.Write([Byte]0)   # reserved
$bw.Write([UInt16]1) # planes
$bw.Write([UInt16]32)# bpp
$bw.Write([UInt32]$pngBytes.Length)
$bw.Write([UInt32]22)# offset
$bw.Write($pngBytes)
$bw.Dispose()
$icoStream.Dispose()
$pngStream.Dispose()
$g.Dispose()
$bmp.Dispose()

# 2. Compile IntervalLauncher.cs with built-in .NET Framework 4.x csc.exe
$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
  $csc = 'C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe'
}
if (-not (Test-Path $csc)) {
  throw 'Could not locate .NET Framework csc.exe'
}

& $csc /nologo /optimize+ /target:winexe "/out:$OutExe" "/win32icon:$IcoPath" `
  /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll `
  "$SrcCs"

if ($LASTEXITCODE -ne 0) {
  throw "csc.exe failed with exit code $LASTEXITCODE"
}

$info = Get-Item $OutExe
Write-Output ("Built " + $info.FullName + " (" + $info.Length + " bytes)")
