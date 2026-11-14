---
name: alimop-db
description: >-
  Atajo para ejecutar consultas SQL rápidamente en la base de datos PostgreSQL de ALIMOP
  sin lidiar con problemas de conexión o entorno en Windows.
---

# Skill: ALIMOP Database (alimop-db)

Usa esta habilidad para interactuar rápida y eficientemente con la base de datos del proyecto ALIMOP.

## Instrucciones de Uso

Cuando necesites consultar, modificar o inspeccionar la base de datos `alimop`, **NO intentes adivinar el comando `psql` ni pedir credenciales**. Usa siempre el siguiente comando exacto en la terminal de PowerShell:

```powershell
$env:PGPASSWORD="adminps26"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d alimop -c "TU_CONSULTA_AQUI"
```

### Ejemplos de uso rápido:

1. **Ver estructura de una tabla:**
   ```powershell
   $env:PGPASSWORD="adminps26"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d alimop -c "\d nombre_tabla"
   ```

2. **Ver los últimos 5 registros de alimentos:**
   ```powershell
   $env:PGPASSWORD="adminps26"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d alimop -c "SELECT id_alimento, nombre, cantidad FROM alimentos ORDER BY id_alimento DESC LIMIT 5;"
   ```

## Reglas Críticas al usar esta habilidad
- Siempre envuelve el query en comillas dobles `" "` para el flag `-c`. Si dentro de tu query necesitas usar texto, usa comillas simples `' '` (ej: `WHERE nombre = 'pan'`).
- Las acciones destructivas (DROP, TRUNCATE, DELETE sin WHERE) **requieren confirmación explícita del usuario**. Pide permiso antes de ejecutarlas.
