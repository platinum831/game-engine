param([string]$Zig='zig')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
& $Zig c++ -target wasm32-freestanding -nostdlib '-Wl,--no-entry' '-Wl,--export=positions' '-Wl,--export=links' '-Wl,--export=solve' '-Wl,--export=predict' -fno-exceptions -ffp-contract=off -O3 src/runtime19.cpp -o "$env:TEMP/relay19.wasm"
if($LASTEXITCODE){throw 'Wasm compile failed'}
$encoded=[Convert]::ToBase64String([IO.File]::ReadAllBytes("$env:TEMP/relay19.wasm"))
[IO.File]::WriteAllText("$PSScriptRoot/src/kernel19.mjs","export const wasm='$encoded'`n")
& $Zig c++ -target x86_64-windows-msvc -c -O3 -fno-math-errno -ffp-contract=off -fno-exceptions src/runtime19.cpp -o "$env:TEMP/relay19.obj"
if($LASTEXITCODE){throw 'Native compile failed'}
$link=(Get-ChildItem 'C:/Program Files/Microsoft Visual Studio/*/*/VC/Tools/MSVC/*/bin/Hostx64/x64/link.exe'|Select-Object -Last 1).FullName
& $link /DLL /NOENTRY /NODEFAULTLIB /OUT:RelayPhysics.dll "/IMPLIB:$env:TEMP/relay19.lib" "$env:TEMP/relay19.obj"
if($LASTEXITCODE){throw 'Native link failed'}

