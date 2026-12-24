# Builds Interval.exe at the repository root (plus custom Folio .ico) using Windows' built-in .NET csc.exe.
# Usage: powershell -ExecutionPolicy Bypass -File dev/tools/desktop/build_exe.ps1
$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = (Resolve-Path (Join-Path $ScriptDir '..\..\..')).Path
$SrcCs = Join-Path $ScriptDir 'IntervalLauncher.cs'
$IcoPath = Join-Path $ScriptDir 'interval.ico'
$OutExe = Join-Path $RootDir 'Interval.exe'

# 1. The same two notes as icon.svg. Keep the tray and high-DPI sizes in one ICO.
Add-Type -AssemblyName System.Drawing
[xml]$mark = Get-Content -LiteralPath (Join-Path $RootDir 'icon.svg') -Raw
$cardBrush = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($mark.svg.rect.fill))
$rootBrush = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($mark.svg.g.rect.fill))
$noteBrush = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($mark.svg.g.circle.fill))
$stringPen = [Drawing.Pen]::new([Drawing.ColorTranslator]::FromHtml($mark.svg.g.color), 4)
$stringPen.StartCap = $stringPen.EndCap = [Drawing.Drawing2D.LineCap]::Round

function New-IntervalRoundedSquare([single]$side, [single]$radius) {
  $outline = [Drawing.Drawing2D.GraphicsPath]::new()
  $d = 2 * $radius
  $outline.AddArc(0, 0, $d, $d, 180, 90)
  $outline.AddArc($side - $d, 0, $d, $d, 270, 90)
  $outline.AddArc($side - $d, $side - $d, $d, $d, 0, 90)
  $outline.AddArc(0, $side - $d, $d, $d, 90, 90)
  $outline.CloseFigure()
  return $outline
}
$card = New-IntervalRoundedSquare 64 13
$diamond = New-IntervalRoundedSquare 14 2.5
$sizes = @(16, 20, 24, 32, 40, 48, 64, 96, 128, 256)
$images = [IO.MemoryStream]::new()
$ico = [IO.MemoryStream]::new()
$writer = [IO.BinaryWriter]::new($ico)
try {
  $writer.Write([uint16]0)
  $writer.Write([uint16]1)
  $writer.Write([uint16]$sizes.Count)
  foreach ($size in $sizes) {
    $bmp = [Drawing.Bitmap]::new($size, $size)
    $g = [Drawing.Graphics]::FromImage($bmp)
    try {
      $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
      $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::Half
      $g.ScaleTransform($size / 64, $size / 64)
      $g.FillPath($cardBrush, $card)
      $g.DrawLine($stringPen, 13, 39, 51, 39)
      $g.FillEllipse($noteBrush, 32.25, 16.25, 17.5, 17.5)
      $g.TranslateTransform(23, 39)
      $g.RotateTransform(45)
      $g.TranslateTransform(-7, -7)
      $g.FillPath($rootBrush, $diamond)
      $start = $images.Position
      $bmp.Save($images, [Drawing.Imaging.ImageFormat]::Png)
      # Each 16-byte entry points past the header and the complete directory.
      $writer.Write([byte]($size % 256))
      $writer.Write([byte]($size % 256))
      $writer.Write([uint16]0)
      $writer.Write([uint16]1)
      $writer.Write([uint16]32)
      $writer.Write([uint32]($images.Position - $start))
      $writer.Write([uint32](6 + 16 * $sizes.Count + $start))
    } finally {
      $g.Dispose()
      $bmp.Dispose()
    }
  }
  $writer.Write($images.ToArray())
  [IO.File]::WriteAllBytes($IcoPath, $ico.ToArray())
} finally {
  $writer.Dispose()
  $ico.Dispose()
  $images.Dispose()
  $card.Dispose()
  $diamond.Dispose()
  $cardBrush.Dispose()
  $noteBrush.Dispose()
  $rootBrush.Dispose()
  $stringPen.Dispose()
}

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
