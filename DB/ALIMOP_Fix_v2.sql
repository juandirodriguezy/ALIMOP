-- ============================================================
-- ALIMOP — Script de CORRECCIONES v2
-- Soluciona los 3 errores del script anterior
-- Ejecutar DESPUÉS de haber corrido ALIMOP_Correcciones_MySQL.sql
-- ============================================================

USE alimop;

-- ────────────────────────────────────────────────────────────
-- FIX 1: Columna contrasena
-- El ALTER anterior falló porque había datos binarios (AES).
-- Solución: vaciar el campo primero, luego cambiar el tipo.
-- ────────────────────────────────────────────────────────────

-- Vaciar los hashes AES que no son compatibles con VARCHAR
UPDATE cliente   SET contrasena = NULL;
UPDATE proveedor SET contrasena = NULL;

-- Ahora sí se puede cambiar el tipo (sin datos binarios)
ALTER TABLE cliente
    MODIFY COLUMN contrasena VARCHAR(255) DEFAULT NULL;

ALTER TABLE proveedor
    MODIFY COLUMN contrasena VARCHAR(255) DEFAULT NULL;

-- ────────────────────────────────────────────────────────────
-- FIX 2: AUTO_INCREMENT en columnas con FK
-- MySQL no permite modificar una columna que es referenciada
-- por un FK. Hay que: (1) soltar el FK, (2) modificar, (3) recrear.
-- ────────────────────────────────────────────────────────────

-- 2a. idCalificacionAlimento en calificacionalimento
--     (referenciada por alimentos.fk_alimento_calificacionAlimento)
ALTER TABLE alimentos DROP FOREIGN KEY fk_alimento_calificacionAlimento;

ALTER TABLE calificacionalimento
    MODIFY COLUMN idCalificacionAlimento INT NOT NULL AUTO_INCREMENT;

ALTER TABLE alimentos
    ADD CONSTRAINT fk_alimento_calificacionAlimento
        FOREIGN KEY (idCalificacionAlimento)
        REFERENCES calificacionalimento(idCalificacionAlimento)
        ON DELETE CASCADE;

-- 2b. idFacturaVenta en facturaventa
--     (referenciada por alimentos.fk_alimentoFacturaVenta)
ALTER TABLE alimentos DROP FOREIGN KEY fk_alimentoFacturaVenta;

ALTER TABLE facturaventa
    MODIFY COLUMN idFacturaVenta INT NOT NULL AUTO_INCREMENT;

ALTER TABLE alimentos
    ADD CONSTRAINT fk_alimentoFacturaVenta
        FOREIGN KEY (idFacturaVenta)
        REFERENCES facturaventa(idFacturaVenta);

-- 2c. idPago en pago
--     (referenciada por facturaventa.fk_facturaVentaPago)
ALTER TABLE facturaventa DROP FOREIGN KEY fk_facturaVentaPago;

ALTER TABLE pago
    MODIFY COLUMN idPago INT NOT NULL AUTO_INCREMENT;

ALTER TABLE facturaventa
    ADD CONSTRAINT fk_facturaVentaPago
        FOREIGN KEY (idPago)
        REFERENCES pago(idPago);

-- ────────────────────────────────────────────────────────────
-- FIX 3: Constraint chk_entidad_bancaria
-- El constraint se intentó crear antes de limpiar los datos.
-- Los datos YA fueron limpiados (UPDATE de 5 filas en efectivo).
-- Solo falta agregar el constraint nuevamente.
-- ────────────────────────────────────────────────────────────

-- Por si quedó a medias, intentar soltar primero (puede fallar sin problema)
ALTER TABLE pago DROP CHECK chk_entidad_bancaria;

-- Ahora agregar con los datos ya limpios
ALTER TABLE pago
    ADD CONSTRAINT chk_entidad_bancaria
        CHECK (MetodoPago = 'Credito' OR EntidadBancaria IS NULL);

-- ────────────────────────────────────────────────────────────
-- Verificación final — mostrar estructura de tablas clave
-- ────────────────────────────────────────────────────────────

SELECT 'cliente' AS tabla, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'alimop' AND TABLE_NAME = 'cliente'
  AND COLUMN_NAME IN ('idCliente', 'correo', 'contrasena', 'created_at')

UNION ALL

SELECT 'proveedor' AS tabla, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'alimop' AND TABLE_NAME = 'proveedor'
  AND COLUMN_NAME IN ('idProveedor', 'correo', 'contrasena', 'created_at')

UNION ALL

SELECT 'alimentos' AS tabla, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'alimop' AND TABLE_NAME = 'alimentos'
  AND COLUMN_NAME IN ('idAlimento', 'ValorUnidad', 'created_at')

UNION ALL

SELECT 'pago' AS tabla, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'alimop' AND TABLE_NAME = 'pago'
  AND COLUMN_NAME IN ('idPago', 'ValorPago', 'MetodoPago')

ORDER BY tabla, COLUMN_NAME;

-- ════════════════════════════════════════════════════════════
-- FIN DEL SCRIPT DE CORRECCIONES v2
-- ════════════════════════════════════════════════════════════
