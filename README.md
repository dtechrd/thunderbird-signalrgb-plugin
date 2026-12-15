# Thunderbird Gaming Mouse (C70) — Plugin Open Source para SignalRGB

Plugin en JavaScript (licencia [MIT](./LICENSE)) para controlar la iluminación RGB del mouse **Thunderbird Gaming Mouse (C70)** directamente desde **SignalRGB** a través de USB HID, sin necesidad de ejecutar el software original del fabricante.

Descarga rápida desde GitHub Releases: https://github.com/dtechrd/thunderbird-signalrgb-plugin/releases/latest

## 1. Instalación rápida (1 clic)

1. Descarga el `.zip` desde [Releases](https://github.com/dtechrd/thunderbird-signalrgb-plugin/releases/latest) y **descomprime toda la carpeta** en tu PC.
2. **Cierra por completo** el software original **Thunderbird Gaming Mouse** (`qcef.exe`) para evitar conflictos de acceso al dispositivo USB HID (revisa la bandeja del sistema o el Administrador de tareas).
3. Haz doble clic en [install.bat](./install.bat).
   - Detectará automáticamente tu carpeta `Documentos` (incluyendo si usas OneDrive).
   - Creará `WhirlwindFX\Plugins` si no existe y copiará [Thunderbird_Gaming_Mouse.js](./Thunderbird_Gaming_Mouse.js).
4. **Reinicia o abre SignalRGB**.
5. Ve a la pestaña **Devices** y selecciona **Thunderbird Gaming Mouse (C70)**.

## 2. Desinstalación

Haz doble clic en [uninstall.bat](./uninstall.bat) y reinicia SignalRGB.

## 3. Instalación manual

Si prefieres hacerlo sin el script, copia [Thunderbird_Gaming_Mouse.js](./Thunderbird_Gaming_Mouse.js) en:

- `%USERPROFILE%\Documents\WhirlwindFX\Plugins\Thunderbird_Gaming_Mouse.js`
  *(o en tu carpeta `Documentos` redirigida por OneDrive si aplica).*

## 4. Evitar congelamiento del cursor (Anti-Freeze)

El microcontrolador Sinowealth de este mouse (`FRC-ZMA-V1.0.0.0`) guarda los cambios de `pLights1` (`0x2A`) en su memoria interna (flash/EEPROM), lo que pausa brevemente la lectura del sensor mientras escribe. En efectos muy rápidos de SignalRGB, enviar demasiados paquetes por segundo puede causar micro-tirones o congelamiento momentáneo del cursor.

Configuración recomendada dentro de **SignalRGB → Devices → Thunderbird Gaming Mouse (C70)**:

- **Para efectos dinámicos (`Canvas`):** mantén **Min Update Interval (ms)** en `500–600 ms` o más, y **Color Deadzone** en `16` o superior para evitar escrituras constantes ante cambios pequeños de gradiente.
- **Para jugar sin nada de lag (0% tirones):** cambia **Lighting Mode** a **Forced**, **Hardware Breathing** o **Hardware Color Shift**. Estos modos envían un único paquete HID al hardware y no vuelven a escribir mientras juegas.
- **Registro de luz (`Light Register`):** puedes probar cambiar de `Profile Light (0x2A)` a `Global Light (0x17)` en la configuración del dispositivo.

## 5. Cómo guardarlo para siempre (Respaldo / GitHub)

Para no perderlo nunca aunque formatees o cambies de PC:

- **Desde GitHub:** clona o descarga el último `.zip` desde https://github.com/dtechrd/thunderbird-signalrgb-plugin/releases/latest.
- **En la nube o USB:** guarda `Thunderbird-SignalRGB-Plugin.zip` en Google Drive, OneDrive o una memoria USB. Cuando lo necesites, descomprímelo y ejecuta `install.bat`.

## 6. Dispositivo compatible y protocolo USB HID

- **Modelo:** Thunderbird Gaming Mouse (interno `c70`, firmware `FRC-ZMA-V1.0.0.0`)
- **Vendor ID (`VID`):** `0x258A`
- **Product ID (`PID`):** `0x0012`
- **Interfaz HID:** `MI_01` (`COL02`), `UsagePage = 0xFFA0`, `Usage = 0x0001`

La comunicación utiliza **HID Feature Reports** de **64 bytes** con `Report ID = 0x03`:

| Offset | Tamaño | Valor / Campo | Descripción |
| --- | --- | --- | --- |
| `0` | 1 byte | `0x03` | HID Feature Report ID (64 bytes) |
| `1` | 1 byte | `0x06` | Comando `dcWriteProp` |
| `2..3` | 2 bytes | `0xBB 0xAA` | Firma del protocolo |
| `4..5` | 2 bytes (LE) | `0x2A 0x00` o `0x17 0x00` | ID de propiedad: `42` (`pLights1`) o `23` (`gLights`) |
| `6..7` | 2 bytes (LE) | `0x0A 0x00` | Longitud del payload (`10` bytes) |
| `8..10` | 3 bytes | `R`, `G`, `B` | Color RGB (`0..255`) |
| `11` | 1 byte | `0x00..0x03` | Modo (`0` = apagado, `1` = fijo, `2` = respiración, `3` = cambio de color) |
| `12` | 1 byte | `0x00` | Reservado |
| `13` | 1 byte | `1..3` | Brillo (`1` = bajo, `2` = medio, `3` = alto) |
| `14` | 1 byte | `5` / `3` / `1` | Velocidad (`5` = lento, `3` = medio, `1` = rápido) |
| `15..17` | 3 bytes | `0x00 0x00 0x00` | Relleno del payload |
| `18..63` | 46 bytes | `0x00` | Relleno hasta completar 64 bytes |

## 7. Parámetros del plugin

- **Lighting Mode:** `Canvas` (sincronizado con el lienzo de SignalRGB), `Forced` (color fijo), `Hardware Breathing` (respiración nativa del mouse), `Hardware Color Shift` (ciclo de colores nativo del mouse).
- **Hardware Brightness:** `Dim (1)`, `Medium (2)`, `Bright (3)`.
- **Hardware Animation Speed:** `Slow (5)`, `Medium (3)`, `Fast (1)` (aplica a los modos hardware animados).
- **Light Register:** `Profile Light (0x2A)` o `Global Light (0x17)`.
- **Min Update Interval (ms):** intervalo mínimo entre envíos en modo `Canvas` (mínimo `150 ms`, por defecto `600 ms`).
- **Color Deadzone:** umbral de cambio mínimo por canal RGB para omitir envíos innecesarios (por defecto `16`).

> **Nota:** Al apagar o suspender SignalRGB (`Shutdown`), el plugin envía el color de apagado configurado omitiendo el límite de intervalo y la zona muerta para asegurar que el LED se apague o actualice correctamente.

## 8. Solución de problemas

- **El mouse no aparece en SignalRGB (`Devices`):**
  1. Asegúrate de que el proceso `qcef.exe` esté completamente cerrado (revisa el Administrador de tareas / bandeja del sistema).
  2. Abre la consola de SignalRGB (**Settings → Console** o el icono de consola en el dispositivo) y comprueba si aparece el mensaje `Initialized Thunderbird Gaming Mouse (258A:0012)` o algún error de apertura HID.
- **El cursor se congela o da tirones con efectos rápidos:** sube **Min Update Interval (ms)** (por ejemplo a `800–1000 ms`) y **Color Deadzone** (a `24+`), o usa un modo hardware (`Forced`, `Hardware Breathing`, `Hardware Color Shift`).
- **El color no cambia:** prueba cambiar `Light Register` de `Profile Light (0x2A)` a `Global Light (0x17)` en la configuración del dispositivo en SignalRGB.
