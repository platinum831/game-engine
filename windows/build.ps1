$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    $sdk = '1.0.2903.40'
    $path = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
    New-Item -ItemType Directory -Path $path | Out-Null
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$sdk/microsoft.web.webview2.$sdk.nupkg" -OutFile "$path\sdk.zip"
    Expand-Archive "$path\sdk.zip" "$path\sdk"
    foreach ($name in 'Core','WinForms') {
        Copy-Item "$path\sdk\lib\net462\Microsoft.Web.WebView2.$name.dll" Kit
    }
    Copy-Item "$path\sdk\runtimes\win-x64\native\WebView2Loader.dll" Kit
    & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /out:RelayBuilder.exe Builder.cs
    if ($LASTEXITCODE) {throw 'Compilation failed'}
} finally {
    Pop-Location
}
