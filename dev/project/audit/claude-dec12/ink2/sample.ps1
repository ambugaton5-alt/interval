# Opus · 12 December 2026 · body-versus-paper samples on the live-03 phone proofs.
# 7 × 7 px mean of 0.2126R + 0.7152G + 0.0722B, sampled 18 device px left of each
# marker centre so the letter is excluded. Images are 824 px wide (412 CSS px at 2×).
# Run: powershell -ExecutionPolicy Bypass -File dev/project/audit/claude-dec12/ink2/sample.ps1
Add-Type -AssemblyName System.Drawing
$p = Join-Path $PSScriptRoot "..\..\..\..\render\truth\set-1121\live-03\proof"
function L($bmp,$cx,$cy){ $s=0;$n=0; for($x=$cx-3;$x -le $cx+3;$x++){for($y=$cy-3;$y -le $cy+3;$y++){$c=$bmp.GetPixel($x,$y); $s+=0.2126*$c.R+0.7152*$c.G+0.0722*$c.B;$n++}}; [math]::Round($s/$n,1) }
foreach($t in 'light','dark'){
  $b = New-Object System.Drawing.Bitmap (Join-Path $p "jam-$t.png")
  "{0}: black E s4f2 {1} | pearl A s3f2 {2} | pearl D s2f3 {3} | paper {4} | jade C s5f3 {5}" -f $t,(L $b 186 700),(L $b 185 611),(L $b 312 524),(L $b 260 655),(L $b 318 788)
  $b.Dispose()
}
