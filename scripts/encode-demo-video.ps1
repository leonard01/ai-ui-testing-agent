$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime

$null = [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null = [Windows.Storage.StorageFolder,Windows.Storage,ContentType=WindowsRuntime]
$null = [Windows.Storage.CreationCollisionOption,Windows.Storage,ContentType=WindowsRuntime]
$null = [Windows.Media.Transcoding.MediaTranscoder,Windows.Media.Transcoding,ContentType=WindowsRuntime]
$null = [Windows.Media.Transcoding.PrepareTranscodeResult,Windows.Media.Transcoding,ContentType=WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile,Windows.Media.MediaProperties,ContentType=WindowsRuntime]
$null = [Windows.Media.MediaProperties.VideoEncodingQuality,Windows.Media.MediaProperties,ContentType=WindowsRuntime]

$methods = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
$operation = $methods | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' }
$progress = $methods | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' }

function Wait-Operation($request, $type) {
  $task = $operation.MakeGenericMethod($type).Invoke($null, @($request))
  $task.GetAwaiter().GetResult()
}

$inputFile = $env:TESTLATTICE_VIDEO_INPUT
$outputFile = $env:TESTLATTICE_VIDEO_OUTPUT
$source = Wait-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($inputFile)) ([Windows.Storage.StorageFile])
$folder = Wait-Operation ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync([IO.Path]::GetDirectoryName($outputFile))) ([Windows.Storage.StorageFolder])
$destination = Wait-Operation ($folder.CreateFileAsync([IO.Path]::GetFileName($outputFile), [Windows.Storage.CreationCollisionOption]::FailIfExists)) ([Windows.Storage.StorageFile])
$profile = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp4([Windows.Media.MediaProperties.VideoEncodingQuality]::HD1080p)
$profile.Video.Bitrate = 3500000
$transcoder = New-Object Windows.Media.Transcoding.MediaTranscoder
if ($env:TESTLATTICE_VIDEO_TRIM_START) {
  $trimSeconds = [double]::Parse($env:TESTLATTICE_VIDEO_TRIM_START, [Globalization.CultureInfo]::InvariantCulture)
  $transcoder.TrimStartTime = [TimeSpan]::FromSeconds($trimSeconds)
}
$prepared = Wait-Operation ($transcoder.PrepareFileTranscodeAsync($source, $destination, $profile)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (!$prepared.CanTranscode) { throw "Windows Media Foundation cannot encode the recording: $($prepared.FailureReason)" }

$task = $progress.MakeGenericMethod([double]).Invoke($null, @($prepared.TranscodeAsync()))
$task.GetAwaiter().GetResult()
