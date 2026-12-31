# Run from the repo root against the game built by Studio case 20.
param([Parameter(Mandatory=$true)][string]$GameZip)
$ErrorActionPreference='Stop'
$temp=Join-Path $env:TEMP ('relay29-'+[guid]::NewGuid())
Expand-Archive -LiteralPath $GameZip -DestinationPath $temp
$source=Join-Path $temp 'Drive.cs'
Set-Content -LiteralPath $source -Value 'using Relay; public class Drive:Plugin {public override void Tick(State s,Output output){output.message="Ready";}}'
$test=Start-Process -FilePath (Join-Path $temp Game.exe) -WorkingDirectory $temp -WindowStyle Hidden -ArgumentList '--test','--expect-score','--dev-plugin','Drive.cs' -PassThru
Start-Sleep -Seconds 3
if($test.HasExited){throw 'Game exited before the plugin change'}
Copy-Item windows/FirstDrive.cs $source -Force
if(!$test.WaitForExit(17000)){throw 'Game startup timed out'}
if($test.ExitCode){throw "Score assertion failed ($($test.ExitCode))"}
Write-Output 'Reloaded FirstDrive and received 25 points.'
