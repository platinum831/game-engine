$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
    $runtime=Join-Path $PSScriptRoot 'Runtime24'
    New-Item -ItemType Directory -Force -Path $runtime | Out-Null
    Copy-Item Kit/*.dll,Kit/*.txt $runtime
    $fx="$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319"
    $metadata=Get-ChildItem "${env:ProgramFiles(x86)}/Windows Kits/10/UnionMetadata/10.*/Windows.winmd" | Sort-Object FullName -Descending | Select-Object -First 1
    $wheel=@()
    if($metadata){
        $wheel=@('/define:WHEEL25',"/reference:$($metadata.FullName)","/reference:$fx/System.Runtime.WindowsRuntime.dll","/reference:$fx/System.Numerics.Vectors.dll","/reference:$fx/System.Numerics.dll","/reference:${env:ProgramFiles(x86)}/Reference Assemblies/Microsoft/Framework/.NETFramework/v4.8/Facades/System.Runtime.dll")
    }else{Write-Warning 'Windows SDK metadata missing. Building without wheel torque.'}
    & "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" @wheel /nologo /target:winexe /platform:x64 /optimize+ /out:Runtime24\Game.exe /reference:Kit\Microsoft.Web.WebView2.Core.dll /reference:Kit\Microsoft.Web.WebView2.WinForms.dll /reference:System.Web.Extensions.dll /reference:Microsoft.CSharp.dll Kit\Game.cs
    if ($LASTEXITCODE) {throw 'Game runtime compilation failed'}
    Compress-Archive -Force -Path Runtime24\Game.exe,Runtime24/*.dll,Runtime24/*.txt -DestinationPath Runtime24.zip
} finally {Pop-Location}
