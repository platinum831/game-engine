param([switch]$UseLocalSdk)
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    if (!$UseLocalSdk) {
    $sdk = '1.0.2903.40'
    $path = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
    New-Item -ItemType Directory -Path $path | Out-Null
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$sdk/microsoft.web.webview2.$sdk.nupkg" -OutFile "$path\sdk.zip"
    Expand-Archive "$path\sdk.zip" "$path\sdk"
    foreach ($name in 'Core','WinForms') {
        Copy-Item "$path\sdk\lib\net462\Microsoft.Web.WebView2.$name.dll" Kit
    }
    Copy-Item "$path\sdk\runtimes\win-x64\native\WebView2Loader.dll" Kit
    }
    & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /out:RelayBuilder.exe Builder.cs
    if ($LASTEXITCODE) {throw 'Compilation failed'}
    $editor = Join-Path $PSScriptRoot 'Editor'
    New-Item -ItemType Directory -Path $editor -Force | Out-Null
    Copy-Item Kit\*.dll,Kit\*.txt,..\Relay-Collision-Range.html -Destination $editor
    & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /out:Editor\RelayEditor.exe /reference:Kit\Microsoft.Web.WebView2.Core.dll /reference:Kit\Microsoft.Web.WebView2.WinForms.dll Editor.cs
    if ($LASTEXITCODE) {throw 'Editor compilation failed'}
} finally {
    Pop-Location
}
