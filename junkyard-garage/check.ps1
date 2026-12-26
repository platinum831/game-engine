$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
    $kit='..\windows\Kit'
    $sources=@('Garage.cs','Store.cs','Check.cs','..\windows\FirstDrive.cs',"$kit\Game.cs")
    $refs=@('/r:System.Web.Extensions.dll',"/r:$kit\Microsoft.Web.WebView2.Core.dll","/r:$kit\Microsoft.Web.WebView2.WinForms.dll")
    & "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /out:Check.exe /main:Check /platform:x64 $refs $sources
    if($LASTEXITCODE){ throw 'Compile failed' }
    ./Check.exe
    if($LASTEXITCODE){ throw 'Checks failed' }
} finally {Pop-Location}



