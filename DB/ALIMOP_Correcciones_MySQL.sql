-- ============================================================
-- ALIMOP — Script de correcciones para MySQL (versión actual)
-- Aplica mejoras sin romper la estructura existente
-- Ejecutar en orden sobre la BD alimop existente
-- ============================================================

USE alimop;

-- ────────────────────────────────────────────────────────────
-- PASO 1: Cambiar tipo de contrasena a VARCHAR(255)
-- (Necesario para almacenar hashes bcrypt en lugar de AES)
-- IMPORTANTE: Esto borrará las contraseñas existentes.
-- Los usuarios deberán registrarse nuevamente o un admin
-- puede usar el script de migración de contraseñas incluido.
-- ────────────────────────────────────────────────────────────

ALTER TABLE cliente
    MODIFY COLUMN contrasena VARCHAR(255) DEFAULT NULL;

ALTER TABLE proveedor
    MODIFY COLUMN contrasena VARCHAR(255) DEFAULT NULL;

-- ────────────────────────────────────────────────────────────
-- PASO 2: Agregar UNIQUE en correos
-- ────────────────────────────────────────────────────────────

ALTER TABLE cliente
    ADD CONSTRAINT uq_cliente_correo UNIQUE (correo);

ALTER TABLE proveedor
    ADD CONSTRAINT uq_proveedor_correo UNIQUE (correo);

-- ────────────────────────────────────────────────────────────
-- PASO 3: Corregir tipos monetarios a DECIMAL(12,2)
-- ────────────────────────────────────────────────────────────

ALTER TABLE alimentos
    MODIFY COLUMN ValorUnidad DECIMAL(12,2) DEFAULT NULL;

ALTER TABLE facturaventa
    MODIFY COLUMN ValorTotal DECIMAL(12,2) DEFAULT NULL;

ALTER TABLE pago
    MODIFY COLUMN ValorPago DECIMAL(12,2) DEFAULT NULL;

ALTER TABLE promociones
    MODIFY COLUMN PrecioFinal DECIMAL(12,2) DEFAULT NULL;

-- ────────────────────────────────────────────────────────────
-- PASO 4: Corregir IVA y Descuento a DECIMAL(5,2)
-- (se guardan como número puro, ej: 19.00 en lugar de "19%")
-- ────────────────────────────────────────────────────────────

-- Primero convertir los valores existentes antes de cambiar tipo
UPDATE facturaventa
    SET Iva = CAST(REPLACE(Iva, '%', '') AS DECIMAL(5,2))
    WHERE Iva LIKE '%\%%';

UPDATE facturaventa
    SET Descuento = CAST(REPLACE(Descuento, '%', '') AS DECIMAL(5,2))
    WHERE Descuento LIKE '%\%%';

UPDATE promociones
    SET Descuento = CAST(REPLACE(Descuento, '%', '') AS DECIMAL(5,2))
    WHERE Descuento LIKE '%\%%';

ALTER TABLE facturaventa
    MODIFY COLUMN Iva       DECIMAL(5,2) DEFAULT 19.00,
    MODIFY COLUMN Descuento DECIMAL(5,2) DEFAULT 0.00;

ALTER TABLE promociones
    MODIFY COLUMN Descuento DECIMAL(5,2) DEFAULT 0.00;

-- ────────────────────────────────────────────────────────────
-- PASO 5: Agregar AUTO_INCREMENT a las PKs que les falta
-- ────────────────────────────────────────────────────────────

ALTER TABLE calificacionalimento
    MODIFY COLUMN idCalificacionAlimento INT NOT NULL AUTO_INCREMENT;

ALTER TABLE facturaventa
    MODIFY COLUMN idFacturaVenta INT NOT NULL AUTO_INCREMENT;

ALTER TABLE pago
    MODIFY COLUMN idPago INT NOT NULL AUTO_INCREMENT;

ALTER TABLE pqr
    MODIFY COLUMN idPQR INT NOT NULL AUTO_INCREMENT;

ALTER TABLE promociones
    MODIFY COLUMN idPromociones INT NOT NULL AUTO_INCREMENT;

-- ────────────────────────────────────────────────────────────
-- PASO 6: Agregar campos de auditoría (created_at / updated_at)
-- ────────────────────────────────────────────────────────────

ALTER TABLE cliente
    ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE proveedor
    ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE alimentos
    ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE promociones
    ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE pqr
    ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- ────────────────────────────────────────────────────────────
-- PASO 7: Constraint — EntidadBancaria solo aplica a crédito
-- ────────────────────────────────────────────────────────────

ALTER TABLE pago
    ADD CONSTRAINT chk_entidad_bancaria
        CHECK (MetodoPago = 'Credito' OR EntidadBancaria IS NULL);

-- Limpiar datos incoherentes existentes (efectivo con entidad bancaria)
UPDATE pago
    SET EntidadBancaria = NULL
    WHERE MetodoPago = 'Efectivo';

-- ────────────────────────────────────────────────────────────
-- PASO 8: Constraint — fechaProduccion debe ser < fechaVencimiento
-- ────────────────────────────────────────────────────────────

ALTER TABLE alimentos
    ADD CONSTRAINT chk_fechas_alimento
        CHECK (fechaProduccion IS NULL OR fechaProduccion < fechaVencimiento);

-- ────────────────────────────────────────────────────────────
-- PASO 9: Actualizar charset a utf8mb4 (todas las tablas)
-- ────────────────────────────────────────────────────────────

ALTER TABLE alimentos             CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE asignacionalimento    CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE calificacionalimento  CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE cliente               CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE facturaventa          CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE pago                  CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE pqr                   CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE promociones           CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE proveedor             CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER DATABASE alimop DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- PASO 10: Actualizar vistas para reflejar tipos numéricos
-- (sin formateo en SQL — el formato debe ir en el backend)
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE VIEW reporte_alimentos_completo AS
SELECT
    a.idAlimento            AS ID,
    a.tipoAlimento          AS Tipo_Alimento,
    a.nombre                AS Nombre_Producto,
    a.fechaVencimiento      AS Fecha_Vencimiento,
    a.fechaProduccion       AS Fecha_Produccion,
    a.ValorUnidad           AS Valor_Unidad,
    a.cantidad              AS Cantidad_Stock,
    c.ClaseAlimento         AS Clase_Alimento,
    c.Nivel                 AS Nivel_Prioridad,
    c.Manipulacion          AS Requiere_Manipulacion,
    c.TipoManipulacion      AS Tipo_Manipulacion,
    c.Conservacion          AS Condicion_Conservacion
FROM alimentos a
LEFT JOIN calificacionalimento c ON a.idCalificacionAlimento = c.idCalificacionAlimento
ORDER BY a.fechaVencimiento;

CREATE OR REPLACE VIEW reporte_vencimientos AS
SELECT
    a.idAlimento                                        AS ID,
    a.tipoAlimento                                      AS Tipo_Alimento,
    a.nombre                                            AS Nombre_Producto,
    a.fechaVencimiento                                  AS Fecha_Vencimiento,
    DATEDIFF(a.fechaVencimiento, CURDATE())             AS Dias_para_Vencer,
    a.ValorUnidad                                       AS Valor_Unidad,
    a.cantidad                                          AS Cantidad_Stock,
    CASE
        WHEN DATEDIFF(a.fechaVencimiento, CURDATE()) <= 7  THEN 'CRITICO'
        WHEN DATEDIFF(a.fechaVencimiento, CURDATE()) <= 30 THEN 'PROXIMO'
        ELSE 'NORMAL'
    END AS Estado_Vencimiento
FROM alimentos a
WHERE a.fechaVencimiento >= CURDATE()
ORDER BY a.fechaVencimiento;

CREATE OR REPLACE VIEW reporte_promociones AS
SELECT
    a.idAlimento                        AS ID,
    a.nombre                            AS Nombre_Producto,
    a.tipoAlimento                      AS Tipo_Alimento,
    a.ValorUnidad                       AS Precio_Regular,
    p.Descuento                         AS Descuento_Aplicado,
    p.PrecioFinal                       AS Precio_Promocional,
    (a.ValorUnidad - p.PrecioFinal)     AS Ahorro_por_Unidad,
    p.Fecha                             AS Fecha_Promocion,
    a.cantidad                          AS Stock_Disponible
FROM alimentos a
JOIN promociones p ON a.idAlimento = p.idAlimento
WHERE p.Fecha >= CURDATE() OR p.Fecha IS NULL
ORDER BY (a.ValorUnidad - p.PrecioFinal) DESC;

-- ────────────────────────────────────────────────────────────
-- PASO 11: Actualizar stored procedures (sin emojis en texto)
-- ────────────────────────────────────────────────────────────

DROP PROCEDURE IF EXISTS generar_reporte_stock_bajo;
DELIMITER ;;
CREATE PROCEDURE generar_reporte_stock_bajo()
BEGIN
    SELECT
        a.idAlimento        AS ID,
        a.tipoAlimento      AS Tipo_Alimento,
        a.nombre            AS Nombre_Producto,
        a.cantidad          AS Cantidad_Actual,
        a.ValorUnidad       AS Valor_Unidad,
        a.fechaVencimiento  AS Fecha_Vencimiento,
        CASE
            WHEN a.cantidad <= 2 THEN 'STOCK CRITICO'
            WHEN a.cantidad <= 5 THEN 'STOCK BAJO'
            ELSE 'STOCK SUFICIENTE'
        END AS Estado_Stock
    FROM alimentos a
    WHERE a.cantidad <= 5
    ORDER BY a.cantidad ASC;
END;;
DELIMITER ;

DROP PROCEDURE IF EXISTS generar_reporte_vencimientos;
DELIMITER ;;
CREATE PROCEDURE generar_reporte_vencimientos()
BEGIN
    SELECT
        a.idAlimento                                    AS ID,
        a.tipoAlimento                                  AS Tipo_Alimento,
        a.nombre                                        AS Nombre_Producto,
        a.fechaVencimiento                              AS Fecha_Vencimiento,
        DATEDIFF(a.fechaVencimiento, CURDATE())         AS Dias_para_Vencer,
        a.ValorUnidad                                   AS Valor_Unidad,
        a.cantidad                                      AS Cantidad_Stock,
        CASE
            WHEN DATEDIFF(a.fechaVencimiento, CURDATE()) <= 7  THEN 'CRITICO'
            WHEN DATEDIFF(a.fechaVencimiento, CURDATE()) <= 30 THEN 'PROXIMO'
            ELSE 'NORMAL'
        END AS Estado_Vencimiento
    FROM alimentos a
    WHERE a.fechaVencimiento >= CURDATE()
    ORDER BY a.fechaVencimiento ASC;
END;;
DELIMITER ;

-- ════════════════════════════════════════════════════════════
-- FIN DEL SCRIPT DE CORRECCIONES MYSQL
-- ════════════════════════════════════════════════════════════
