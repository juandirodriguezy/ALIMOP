-- ============================================================
-- ALIMOP — Base de Datos para PostgreSQL
-- Versión corregida y mejorada
-- Compatible con PostgreSQL 14+
-- ============================================================

-- Crear la base de datos (ejecutar como superusuario)
-- CREATE DATABASE alimop
--     WITH ENCODING 'UTF8'
--     LC_COLLATE = 'es_CO.UTF-8'
--     LC_CTYPE   = 'es_CO.UTF-8'
--     TEMPLATE   = template0;

-- Conectar a la base de datos antes de continuar:
-- \c alimop

-- ────────────────────────────────────────────────────────────
-- TIPOS ENUM (PostgreSQL usa tipos propios para ENUMs)
-- ────────────────────────────────────────────────────────────

CREATE TYPE tipo_alimento_enum    AS ENUM ('Proteina','Verdura','Fruta','Grano','Enlatado','Lacteo','Bebida','Otros');
CREATE TYPE clase_alimento_enum   AS ENUM ('Natural','Procesado');
CREATE TYPE nivel_prioridad_enum  AS ENUM ('Prioritario','Moderado','Pasivo');
CREATE TYPE sino_enum             AS ENUM ('SI','NO');
CREATE TYPE tipo_manipulacion_enum AS ENUM ('Delicado','Normal','Duro');
CREATE TYPE conservacion_enum     AS ENUM ('Frio','Calor','Ambiente');
CREATE TYPE metodo_pago_enum      AS ENUM ('Efectivo','Credito');
CREATE TYPE calificacion_pqr_enum AS ENUM ('Excelente','Bueno','Regular','Malo');

-- ────────────────────────────────────────────────────────────
-- TABLA: calificacionalimento
-- ────────────────────────────────────────────────────────────

CREATE TABLE calificacionalimento (
    id_calificacion_alimento  SERIAL PRIMARY KEY,
    clase_alimento            clase_alimento_enum    DEFAULT NULL,
    nivel                     nivel_prioridad_enum   DEFAULT NULL,
    manipulacion              sino_enum              DEFAULT NULL,
    tipo_manipulacion         tipo_manipulacion_enum DEFAULT NULL,
    conservacion              conservacion_enum      DEFAULT NULL
);

-- ────────────────────────────────────────────────────────────
-- TABLA: cliente
-- ────────────────────────────────────────────────────────────

CREATE TABLE cliente (
    id_cliente     SERIAL PRIMARY KEY,
    correo         VARCHAR(100) NOT NULL,
    contrasena     VARCHAR(255) NOT NULL,           -- hash bcrypt
    nombre_usuario VARCHAR(50)  NOT NULL,
    created_at     TIMESTAMP    DEFAULT NOW(),
    updated_at     TIMESTAMP    DEFAULT NOW(),

    CONSTRAINT uq_cliente_correo UNIQUE (correo)
);

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cliente_updated_at
    BEFORE UPDATE ON cliente
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ────────────────────────────────────────────────────────────
-- TABLA: proveedor
-- ────────────────────────────────────────────────────────────

CREATE TABLE proveedor (
    id_proveedor           SERIAL PRIMARY KEY,
    nombre_proveedor       VARCHAR(50)  NOT NULL,
    correo                 VARCHAR(50)  NOT NULL,
    contrasena             VARCHAR(255) NOT NULL,   -- hash bcrypt
    nombre_establecimiento VARCHAR(45)  DEFAULT NULL,
    direccion              VARCHAR(100) DEFAULT NULL,
    telefono               VARCHAR(20)  DEFAULT NULL,
    created_at             TIMESTAMP    DEFAULT NOW(),
    updated_at             TIMESTAMP    DEFAULT NOW(),

    CONSTRAINT uq_proveedor_correo UNIQUE (correo)
);

CREATE TRIGGER trg_proveedor_updated_at
    BEFORE UPDATE ON proveedor
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ────────────────────────────────────────────────────────────
-- TABLA: pago
-- ────────────────────────────────────────────────────────────

CREATE TABLE pago (
    id_pago         SERIAL PRIMARY KEY,
    valor_pago      DECIMAL(12,2)    DEFAULT NULL,
    metodo_pago     metodo_pago_enum DEFAULT NULL,
    entidad_bancaria VARCHAR(45)     DEFAULT NULL,

    -- Constraint: entidad bancaria solo aplica a pagos con crédito
    CONSTRAINT chk_entidad_bancaria
        CHECK (metodo_pago = 'Credito' OR entidad_bancaria IS NULL)
);

-- ────────────────────────────────────────────────────────────
-- TABLA: facturaventa
-- ────────────────────────────────────────────────────────────

CREATE TABLE facturaventa (
    id_factura_venta SERIAL PRIMARY KEY,
    fecha            TIMESTAMP    DEFAULT NULL,
    valor_total      DECIMAL(12,2) DEFAULT NULL,
    iva              DECIMAL(5,2)  DEFAULT 19.00,   -- porcentaje numérico, ej: 19.00
    descuento        DECIMAL(5,2)  DEFAULT 0.00,    -- porcentaje numérico, ej: 10.00
    id_cliente       INT          NOT NULL,
    id_pago          INT          NOT NULL,

    CONSTRAINT fk_factura_cliente FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente),
    CONSTRAINT fk_factura_pago    FOREIGN KEY (id_pago)    REFERENCES pago(id_pago)
);

-- ────────────────────────────────────────────────────────────
-- TABLA: alimentos
-- ────────────────────────────────────────────────────────────

CREATE TABLE alimentos (
    id_alimento             SERIAL PRIMARY KEY,
    tipo_alimento           tipo_alimento_enum DEFAULT NULL,
    nombre                  VARCHAR(45)        DEFAULT NULL,
    fecha_vencimiento       DATE               DEFAULT NULL,
    fecha_produccion        DATE               DEFAULT NULL,
    valor_unidad            DECIMAL(12,2)      DEFAULT NULL,
    cantidad                INT                DEFAULT NULL,
    id_calificacion_alimento INT               DEFAULT NULL,
    created_at              TIMESTAMP          DEFAULT NOW(),
    updated_at              TIMESTAMP          DEFAULT NOW(),

    CONSTRAINT fk_alimento_calificacion
        FOREIGN KEY (id_calificacion_alimento)
        REFERENCES calificacionalimento(id_calificacion_alimento)
        ON DELETE SET NULL,

    -- Validación: fecha de producción debe ser anterior a la de vencimiento
    CONSTRAINT chk_fechas_alimento
        CHECK (fecha_produccion IS NULL OR fecha_produccion < fecha_vencimiento)
);

CREATE TRIGGER trg_alimentos_updated_at
    BEFORE UPDATE ON alimentos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ────────────────────────────────────────────────────────────
-- TABLA: detalle_factura (NUEVA — relación correcta alimento↔factura)
-- Reemplaza la FK directa id_factura_venta en alimentos
-- ────────────────────────────────────────────────────────────

CREATE TABLE detalle_factura (
    id_detalle       SERIAL PRIMARY KEY,
    id_factura_venta INT           NOT NULL,
    id_alimento      INT           NOT NULL,
    cantidad         INT           NOT NULL,
    precio_unitario  DECIMAL(12,2) NOT NULL,

    CONSTRAINT fk_detalle_factura    FOREIGN KEY (id_factura_venta) REFERENCES facturaventa(id_factura_venta),
    CONSTRAINT fk_detalle_alimento   FOREIGN KEY (id_alimento)      REFERENCES alimentos(id_alimento)
);

-- ────────────────────────────────────────────────────────────
-- TABLA: asignacionalimento (relación N:M proveedor–alimento)
-- ────────────────────────────────────────────────────────────

CREATE TABLE asignacionalimento (
    id_asignacion_alimento SERIAL,
    id_proveedor           INT NOT NULL,
    id_alimento            INT NOT NULL,

    PRIMARY KEY (id_asignacion_alimento, id_proveedor, id_alimento),

    CONSTRAINT fk_asignacion_proveedor
        FOREIGN KEY (id_proveedor) REFERENCES proveedor(id_proveedor),
    CONSTRAINT fk_asignacion_alimento
        FOREIGN KEY (id_alimento)  REFERENCES alimentos(id_alimento)
        ON DELETE CASCADE
);

-- ────────────────────────────────────────────────────────────
-- TABLA: pqr
-- ────────────────────────────────────────────────────────────

CREATE TABLE pqr (
    id_pqr       SERIAL PRIMARY KEY,
    calificacion calificacion_pqr_enum DEFAULT NULL,
    fecha        DATE                  DEFAULT NULL,
    descripcion  TEXT,
    id_cliente   INT                   NOT NULL,
    created_at   TIMESTAMP             DEFAULT NOW(),
    updated_at   TIMESTAMP             DEFAULT NOW(),

    CONSTRAINT fk_pqr_cliente FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente)
);

CREATE TRIGGER trg_pqr_updated_at
    BEFORE UPDATE ON pqr
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ────────────────────────────────────────────────────────────
-- TABLA: promociones
-- ────────────────────────────────────────────────────────────

CREATE TABLE promociones (
    id_promociones SERIAL PRIMARY KEY,
    fecha_inicio   TIMESTAMP      DEFAULT NULL,    -- Fecha+Hora unificadas
    fecha_fin      TIMESTAMP      DEFAULT NULL,    -- Fecha de fin de la promoción
    descuento      DECIMAL(5,2)   DEFAULT 0.00,   -- Porcentaje numérico
    precio_final   DECIMAL(12,2)  DEFAULT NULL,
    id_alimento    INT            NOT NULL,
    created_at     TIMESTAMP      DEFAULT NOW(),
    updated_at     TIMESTAMP      DEFAULT NOW(),

    CONSTRAINT fk_promociones_alimento
        FOREIGN KEY (id_alimento) REFERENCES alimentos(id_alimento)
        ON DELETE CASCADE
);

CREATE TRIGGER trg_promociones_updated_at
    BEFORE UPDATE ON promociones
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ────────────────────────────────────────────────────────────
-- ÍNDICES adicionales para rendimiento
-- ────────────────────────────────────────────────────────────

CREATE INDEX idx_alimentos_tipo          ON alimentos(tipo_alimento);
CREATE INDEX idx_alimentos_vencimiento   ON alimentos(fecha_vencimiento);
CREATE INDEX idx_alimentos_cantidad      ON alimentos(cantidad);
CREATE INDEX idx_asignacion_proveedor    ON asignacionalimento(id_proveedor);
CREATE INDEX idx_asignacion_alimento     ON asignacionalimento(id_alimento);
CREATE INDEX idx_pqr_cliente             ON pqr(id_cliente);
CREATE INDEX idx_pqr_fecha              ON pqr(fecha);
CREATE INDEX idx_factura_cliente        ON facturaventa(id_cliente);
CREATE INDEX idx_promociones_alimento   ON promociones(id_alimento);
CREATE INDEX idx_promociones_fecha      ON promociones(fecha_inicio);

-- ────────────────────────────────────────────────────────────
-- VISTAS (con funciones PostgreSQL)
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE VIEW reporte_alimentos_completo AS
SELECT
    a.id_alimento                           AS id,
    a.tipo_alimento                         AS tipo_alimento,
    a.nombre                                AS nombre_producto,
    a.fecha_vencimiento                     AS fecha_vencimiento,
    a.fecha_produccion                      AS fecha_produccion,
    a.valor_unidad                          AS valor_unidad,
    a.cantidad                              AS cantidad_stock,
    c.clase_alimento                        AS clase_alimento,
    c.nivel                                 AS nivel_prioridad,
    c.manipulacion                          AS requiere_manipulacion,
    c.tipo_manipulacion                     AS tipo_manipulacion,
    c.conservacion                          AS condicion_conservacion
FROM alimentos a
LEFT JOIN calificacionalimento c ON a.id_calificacion_alimento = c.id_calificacion_alimento
ORDER BY a.fecha_vencimiento;

CREATE OR REPLACE VIEW reporte_vencimientos AS
SELECT
    a.id_alimento                                       AS id,
    a.tipo_alimento                                     AS tipo_alimento,
    a.nombre                                            AS nombre_producto,
    a.fecha_vencimiento                                 AS fecha_vencimiento,
    (a.fecha_vencimiento - CURRENT_DATE)                AS dias_para_vencer,  -- PostgreSQL: resta de fechas
    a.valor_unidad                                      AS valor_unidad,
    a.cantidad                                          AS cantidad_stock,
    CASE
        WHEN (a.fecha_vencimiento - CURRENT_DATE) <= 7  THEN 'CRITICO'
        WHEN (a.fecha_vencimiento - CURRENT_DATE) <= 30 THEN 'PROXIMO'
        ELSE 'NORMAL'
    END AS estado_vencimiento
FROM alimentos a
WHERE a.fecha_vencimiento >= CURRENT_DATE
ORDER BY a.fecha_vencimiento;

CREATE OR REPLACE VIEW reporte_stock_bajo AS
SELECT
    a.id_alimento                AS id,
    a.tipo_alimento              AS tipo_alimento,
    a.nombre                     AS nombre_producto,
    a.cantidad                   AS cantidad_actual,
    a.valor_unidad               AS valor_unidad,
    a.fecha_vencimiento          AS fecha_vencimiento,
    CASE
        WHEN a.cantidad <= 2 THEN 'STOCK CRITICO'
        WHEN a.cantidad <= 5 THEN 'STOCK BAJO'
        ELSE 'STOCK SUFICIENTE'
    END AS estado_stock
FROM alimentos a
WHERE a.cantidad <= 5
ORDER BY a.cantidad ASC;

CREATE OR REPLACE VIEW reporte_promociones AS
SELECT
    a.id_alimento                       AS id,
    a.nombre                            AS nombre_producto,
    a.tipo_alimento                     AS tipo_alimento,
    a.valor_unidad                      AS precio_regular,
    p.descuento                         AS descuento_aplicado,
    p.precio_final                      AS precio_promocional,
    (a.valor_unidad - p.precio_final)   AS ahorro_por_unidad,
    p.fecha_inicio                      AS fecha_inicio_promocion,
    p.fecha_fin                         AS fecha_fin_promocion,
    a.cantidad                          AS stock_disponible
FROM alimentos a
JOIN promociones p ON a.id_alimento = p.id_alimento
WHERE p.fecha_inicio >= CURRENT_TIMESTAMP OR p.fecha_inicio IS NULL
ORDER BY (a.valor_unidad - p.precio_final) DESC;

-- ────────────────────────────────────────────────────────────
-- FUNCIONES (reemplazan los Stored Procedures de MySQL)
-- En PostgreSQL se usan funciones que retornan SETOF o TABLE
-- ────────────────────────────────────────────────────────────

-- Función: Reporte de stock bajo
CREATE OR REPLACE FUNCTION fn_reporte_stock_bajo()
RETURNS TABLE (
    id              INT,
    tipo_alimento   tipo_alimento_enum,
    nombre_producto VARCHAR(45),
    cantidad_actual INT,
    valor_unidad    DECIMAL(12,2),
    fecha_vencimiento DATE,
    estado_stock    TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        a.id_alimento,
        a.tipo_alimento,
        a.nombre,
        a.cantidad,
        a.valor_unidad,
        a.fecha_vencimiento,
        CASE
            WHEN a.cantidad <= 2 THEN 'STOCK CRITICO'
            WHEN a.cantidad <= 5 THEN 'STOCK BAJO'
            ELSE 'STOCK SUFICIENTE'
        END
    FROM alimentos a
    WHERE a.cantidad <= 5
    ORDER BY a.cantidad ASC;
END;
$$ LANGUAGE plpgsql;

-- Función: Reporte de vencimientos
CREATE OR REPLACE FUNCTION fn_reporte_vencimientos()
RETURNS TABLE (
    id                INT,
    tipo_alimento     tipo_alimento_enum,
    nombre_producto   VARCHAR(45),
    fecha_vencimiento DATE,
    dias_para_vencer  INT,
    valor_unidad      DECIMAL(12,2),
    cantidad_stock    INT,
    estado_vencimiento TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        a.id_alimento,
        a.tipo_alimento,
        a.nombre,
        a.fecha_vencimiento,
        (a.fecha_vencimiento - CURRENT_DATE)::INT,
        a.valor_unidad,
        a.cantidad,
        CASE
            WHEN (a.fecha_vencimiento - CURRENT_DATE) <= 7  THEN 'CRITICO'
            WHEN (a.fecha_vencimiento - CURRENT_DATE) <= 30 THEN 'PROXIMO'
            ELSE 'NORMAL'
        END
    FROM alimentos a
    WHERE a.fecha_vencimiento >= CURRENT_DATE
    ORDER BY a.fecha_vencimiento ASC;
END;
$$ LANGUAGE plpgsql;

-- Uso: SELECT * FROM fn_reporte_stock_bajo();
--      SELECT * FROM fn_reporte_vencimientos();

-- ════════════════════════════════════════════════════════════
-- FIN DEL SCRIPT POSTGRESQL
-- ════════════════════════════════════════════════════════════
--
-- NOTA IMPORTANTE — Migración de contraseñas:
-- Las contraseñas existentes en MySQL estaban cifradas con AES.
-- Al migrar a PostgreSQL y bcrypt, los usuarios existentes
-- deberán restablecer su contraseña o el admin puede:
-- 1. Exportar las contraseñas desencriptadas de MySQL
-- 2. Rehashearlas con bcrypt desde un script Node.js
-- 3. Importarlas ya hasheadas a PostgreSQL
--
-- Script de re-hasheo (Node.js):
--   const bcrypt = require('bcrypt');
--   const hash = await bcrypt.hash(passwordEnTextoPlano, 12);
--   // INSERT INTO cliente (contrasena) VALUES (hash)
-- ════════════════════════════════════════════════════════════
