# Turns a finished WAV into an M4A a phone can play, with the encoder built into Windows.   powershell -File phone.ps1 in.wav out.m4a
param([string]$In, [string]$Out)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]
$m = [System.WindowsRuntimeSystemExtensions].GetMethods()
$op = ($m | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$act = ($m | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
function Wait-Op($o, $t) { $k = $op.MakeGenericMethod($t).Invoke($null, @($o)); $k.Wait(); $k.Result }
$src = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path $In).Path)) ([Windows.Storage.StorageFile])
$dir = Split-Path -Parent ([IO.Path]::GetFullPath($Out)); $null = [IO.Directory]::CreateDirectory($dir)
$folder = Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($dir)) ([Windows.Storage.StorageFolder])
$dst = Wait-Op ($folder.CreateFileAsync((Split-Path -Leaf $Out), 'ReplaceExisting')) ([Windows.Storage.StorageFile])
$p = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateM4a('High'); $p.Audio.Bitrate = 256000
$r = Wait-Op ([Windows.Media.Transcoding.MediaTranscoder]::new().PrepareFileTranscodeAsync($src, $dst, $p)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (-not $r.CanTranscode) { throw "Windows cannot convert this file: $($r.FailureReason)" }
$k = $act.MakeGenericMethod([double]).Invoke($null, @($r.TranscodeAsync())); $k.Wait()
"{0} {1:N1} MB" -f (Split-Path -Leaf $Out), ((Get-Item $Out).Length / 1MB)
