param([switch]$Verify)
$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
    ./check.ps1
    New-Item -ItemType Directory -Path out -Force | Out-Null
    Copy-Item ..\windows\Kit\*.dll,..\windows\Kit\*.txt -Destination out
    Copy-Item README.md -Destination out
    node convert.test.mjs
    if($LASTEXITCODE){throw 'Conversion tests failed'}
    node map.mjs
    if($LASTEXITCODE){throw 'Report failed'}
    node build.mjs
    if($LASTEXITCODE){throw 'Game bundle failed'}
    $refs=@('/r:System.Web.Extensions.dll','/r:out\Microsoft.Web.WebView2.Core.dll','/r:out\Microsoft.Web.WebView2.WinForms.dll')
    & "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /target:winexe /platform:x64 /out:out\JunkyardGarage.exe $refs Player.cs Garage.cs Store.cs
    if($LASTEXITCODE){throw 'Player compile failed'}
    if($Verify){
        $profile=[guid]::NewGuid().ToString('N')
        foreach($mode in 'create','reload'){
            $p=Start-Process -FilePath (Resolve-Path out/JunkyardGarage.exe) -ArgumentList $mode,$profile -WindowStyle Hidden -Wait -PassThru
            if($p.ExitCode){throw "Verification failed on $mode. See $env:TEMP\jg-run-$profile"}
            Write-Output "PASS $mode"
        }
    }
} finally {Pop-Location}
