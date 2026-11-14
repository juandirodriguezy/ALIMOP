---
name: alimop-limpieza
description: >-
  Atajo para limpiar archivos basura, caché, logs generados por el sistema y resetear
  dependencias en el Proyecto ALIMOP.
---

# Skill: Limpiador de Proyecto ALIMOP (alimop-limpieza)

Usa esta habilidad para hacer mantenimiento preventivo o correctivo del entorno de desarrollo. Actúa como el servicio de recolección de basura del proyecto.

## Cuándo usar esta habilidad
- Cuando el usuario indique que hay un "error extraño" en React (Vite caché).
- Cuando el usuario solicite "limpiar archivos basura".
- Cuando los logs de tareas del asistente (Antigravity) ocupen demasiado espacio.
- Cuando `npm run dev:all` falle por problemas de dependencias corruptas.

## Tareas de Limpieza (Pasos Ejecutables)

Sigue estos comandos según el nivel de limpieza que pida el usuario:

### 1. Limpieza Ligera (Archivos Basura y Logs)
Elimina los archivos generados automáticamente por NPM, debuggers y logs del sistema. Ejecuta esto en PowerShell en la raíz del proyecto:

```powershell
Remove-Item -Path ".\backend\npm-debug.log*", ".\frontend\npm-debug.log*", ".\backend\yarn-error.log*", ".\frontend\yarn-error.log*" -Force -ErrorAction SilentlyContinue
Remove-Item -Path "C:\Users\juand\.gemini\antigravity\brain\*\.system_generated\tasks\task-*.log" -Force -ErrorAction SilentlyContinue
```

### 2. Limpieza de Caché de Frontend (React/Vite)
A veces Vite se queda pegado con componentes antiguos. Para limpiar su caché y la carpeta de build:

```powershell
Remove-Item -Recurse -Force ".\frontend\node_modules\.vite" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force ".\frontend\dist" -ErrorAction SilentlyContinue
```

### 3. Limpieza Profunda (Nivel Nuclear - `node_modules`)
¡PIDE PERMISO AL USUARIO PRIMERO! Esto borrará las dependencias y requerirá reinstalarlas, tomando un par de minutos.

```powershell
# 1. Borrar dependencias
Remove-Item -Recurse -Force ".\backend\node_modules" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force ".\frontend\node_modules" -ErrorAction SilentlyContinue

# 2. Reinstalar
cd backend && npm install
cd ../frontend && npm install
```

## Ejecución Automática
Si el usuario te dice "Limpia la basura del proyecto", ejecuta los comandos del **Paso 1** y **Paso 2** de inmediato sin preguntar (usando el comando silencioso de powershell) e infórmale qué liberaste. Para el **Paso 3**, consúltale primero.
