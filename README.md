# Predimensionamiento NEC

Aplicación de escritorio para el predimensionamiento de edificios de hormigón armado según la NEC (versión 2).
Funciona sin internet sobre [Neutralinojs](https://neutralino.js.org) 6.4.0.

## Contenido

| Ruta | Descripción |
|---|---|
| `codigo-fuente/resources/index.html` | La aplicación (cálculos y pestañas) |
| `codigo-fuente/resources/js/escritorio.js` | Guardado automático y botones Abrir / Guardar / Imprimir |
| `codigo-fuente/resources/fonts/` | Tipografías IBM Plex incluidas |
| `codigo-fuente/neutralino.config.json` | Configuración de la ventana y permisos |
| `graficos-edificio.html` | Láminas gráficas del edificio |
| `LEEME.txt` | Instrucciones de uso |

## Compilar el .exe

Los ejecutables no se incluyen en el repositorio. Requiere Node.js:

```powershell
cd codigo-fuente
npx @neutralinojs/neu@11.8.0 update
npx @neutralinojs/neu@11.8.0 build --embed-resources
```

El ejecutable queda en `codigo-fuente/dist/Predimensionamiento-NEC/`. Más detalles en `codigo-fuente/COMO-COMPILAR.txt`.
