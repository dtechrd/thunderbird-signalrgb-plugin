@echo off
chcp 65001 >nul
setlocal

set "PLUGIN_NAME=Thunderbird_Gaming_Mouse.js"
set "SOURCE=%~dp0%PLUGIN_NAME%"

echo ============================================================
echo   Instalador - Thunderbird Gaming Mouse (C70) para SignalRGB
echo ============================================================
echo.

if not exist "%SOURCE%" (
    echo [ERROR] No se encontro el archivo "%PLUGIN_NAME%" junto a este instalador.
    echo         Asegurate de descomprimir toda la carpeta antes de ejecutar install.bat.
    goto :end
)

for /f "usebackq delims=" %%I in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('MyDocuments')"`) do set "DOCS_DIR=%%I"
if not defined DOCS_DIR set "DOCS_DIR=%USERPROFILE%\Documents"

set "TARGET_DIR=%DOCS_DIR%\WhirlwindFX\Plugins"

if not exist "%TARGET_DIR%" (
    echo Creando carpeta de plugins: "%TARGET_DIR%"
    mkdir "%TARGET_DIR%"
    if errorlevel 1 (
        echo [ERROR] No se pudo crear la carpeta de destino.
        goto :end
    )
)

tasklist /FI "IMAGENAME eq qcef.exe" 2>nul | find /I "qcef.exe" >nul
if not errorlevel 1 (
    echo [AVISO] Se detecto el software original de Thunderbird ^(qcef.exe^) ejecutandose.
    echo         Cierralo por completo para evitar conflictos USB HID con SignalRGB.
    echo.
)

copy /Y "%SOURCE%" "%TARGET_DIR%\%PLUGIN_NAME%" >nul
if errorlevel 1 (
    echo [ERROR] No se pudo copiar el plugin a "%TARGET_DIR%".
    goto :end
)

echo [OK] Plugin instalado en:
echo      "%TARGET_DIR%\%PLUGIN_NAME%"
echo.

if exist "%LOCALAPPDATA%\VortxEngine\SignalRgbLauncher.exe" (
    tasklist /FI "IMAGENAME eq SignalRgb.exe" 2>nul | find /I "SignalRgb.exe" >nul
    if not errorlevel 1 (
        echo Siguiente paso: Reinicia SignalRGB para cargar el plugin y abre la pestana "Devices".
    ) else (
        echo Siguiente paso: Abre SignalRGB y selecciona "Thunderbird Gaming Mouse (C70)" en "Devices".
    )
) else (
    echo [AVISO] No se detecto SignalRGB instalado en "%LOCALAPPDATA%\VortxEngine".
    echo         Descargalo e instalalo desde https://signalrgb.com y luego abrelo.
)

:end
echo.
if /I not "%~1"=="--no-pause" pause
endlocal
