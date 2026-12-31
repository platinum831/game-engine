$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
    $runtime=Join-Path $PSScriptRoot 'Runtime24'
    New-Item -ItemType Directory -Force -Path $runtime | Out-Null
    Copy-Item Kit/*.dll,Kit/*.txt $runtime
    & "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /out:Runtime24\Game.exe /reference:Kit\Microsoft.Web.WebView2.Core.dll /reference:Kit\Microsoft.Web.WebView2.WinForms.dll /reference:System.Web.Extensions.dll Kit\Game.cs
    if ($LASTEXITCODE) {throw 'Game runtime compilation failed'}
    Compress-Archive -Force -Path Runtime24\Game.exe,Runtime24/*.dll,Runtime24/*.txt -DestinationPath Runtime24.zip
} finally {Pop-Location}
