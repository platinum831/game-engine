@echo off
setlocal
cd /d "%~dp0"
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" set "PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%"
for /f "delims=" %%D in ('dir /b /ad /o-d "%LOCALAPPDATA%\OpenAI\Codex\bin" 2^>nul') do if exist "%LOCALAPPDATA%\OpenAI\Codex\bin\%%D\codex.exe" (
 set "PATH=%LOCALAPPDATA%\OpenAI\Codex\bin\%%D;%PATH%"
 goto ready
)
:ready
where node.exe >nul 2>&1 || (echo Install Node.js first. & pause & exit /b 1)
where codex.exe >nul 2>&1 || (echo Install Codex CLI and sign in first. & pause & exit /b 1)
node.exe roadmap-runner.cjs
if errorlevel 1 pause
