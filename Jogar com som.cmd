@echo off
setlocal DisableDelayedExpansion
set "browser=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%browser%" set "browser=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not exist "%browser%" set "browser=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%browser%" set "browser=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
set "game=%~dp0Jogar.html"
if not exist "%game%" (
 echo Mantenha este arquivo ao lado de Jogar.html.
 pause
 exit /b 1
)
if not exist "%browser%" (
 start "" "%game%"
 exit /b
)
rem Perfil local exclusivo do jogo. Nao altera o navegador de uso pessoal.
start "" "%browser%" --user-data-dir="%LOCALAPPDATA%\LagoaDeMaio\Perfil" --no-first-run --no-default-browser-check --autoplay-policy=no-user-gesture-required --app="file:///%game:\=/%"
