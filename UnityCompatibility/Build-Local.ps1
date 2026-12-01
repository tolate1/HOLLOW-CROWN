param([string]$UnityExe = "$env:ProgramFiles\Unity\Hub\Editor\6000.3.0f1\Editor\Unity.exe")
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
if (!(Test-Path $UnityExe)) { throw "Install Unity 6000.3.0f1 and activate in Unity Hub, or specify -UnityExe." }
function Run([string]$exe, [string[]]$argv) {
  & $exe @argv
  if ($LASTEXITCODE -ne 0) { throw "$exe failed ($LASTEXITCODE)" }
}
Run 'python' @('UnityCompatibility/prepare.py')
Run 'npm.cmd' @('install','--prefix','.unity-art-tools','--no-save','playwright@1.51.1')
Run 'npx.cmd' @('--prefix','.unity-art-tools','playwright','install','chromium')
Run 'node' @('UnityCompatibility/export-art.cjs')
$out=Join-Path $root 'UnityLocalBuild'
New-Item -ItemType Directory -Force $out | Out-Null
$project=Join-Path $root 'Unity'
$buildLog=Join-Path $out 'editor.log'
$exe=Join-Path $out 'HollowCrown.exe'
$p=Start-Process -FilePath $UnityExe -ArgumentList "-batchmode -quit -projectPath `"$project`" -buildTarget Win64 -buildWindows64Player `"$exe`" -logFile `"$buildLog`"" -Wait -PassThru
if($p.ExitCode -ne 0 -or !(Test-Path $exe)){throw "Unity build failed: $buildLog"}
$qa=Join-Path $out 'native-qa';New-Item -ItemType Directory -Force $qa | Out-Null
$log=Join-Path $qa 'player.log'
$p=Start-Process -FilePath $exe -ArgumentList "-screen-fullscreen 0 -screen-width 1280 -screen-height 720 -logFile `"$log`" -hc-smoke `"$qa`"" -PassThru
if(!$p.WaitForExit(240000)){Stop-Process -Id $p.Id -Force;throw "Player smoke timed out"}
if($p.ExitCode -ne 0 -or !(Test-Path (Join-Path $qa 'runtime-report.json'))){throw "Player QA failed: $log"}
$report=Get-Content (Join-Path $qa 'runtime-report.json') -Raw | ConvertFrom-Json
if($report.status -ne 'passed'){throw "Player QA failed: $($report.error)"}
Write-Host "Native Windows build and graphical smoke passed. $out"
