@echo off
chcp 65001 >nul
setlocal

set "PLUGIN_NAME=Thunderbird_Gaming_Mouse.js"

echo ============================================================
echo   Desinstalador - Thunderbird Gaming Mouse (C70) SignalRGB
echo ============================================================
echo.

for /f "usebackq delims=" %%I in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('MyDocuments')"`) do set "DOCS_DIR=%%I"
if not defined DOCS_DIR set "DOCS_DIR=%USERPROFILE%\Documents"

set "TARGET_FILE=%DOCS_DIR%\WhirlwindFX\Plugins\%PLUGIN_NAME%"

if exist "%TARGET_FILE%" (
    del /F /Q "%TARGET_FILE%"
    if errorlevel 1 (
        echo [ERROR] No se pudo eliminar "%TARGET_FILE%".
    ) else (
        echo [OK] Plugin eliminado de:
        echo      "%TARGET_FILE%"
        echo.
        echo Reinicia SignalRGB si estaba abierto para aplicar los cambios.
    )
) else (
    echo [INFO] El plugin no estaba instalado en:
    echo        "%TARGET_FILE%"
)

echo.
if /I not "%~1"=="--no-pause" pause
endlocal
