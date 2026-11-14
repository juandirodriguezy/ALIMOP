-- ==============================================================================
-- ALIMOP - OPTIMIZACIÓN DE BASE DE DATOS (Fusión de tablas redundantes)
-- ==============================================================================
-- Este script:
-- 1. Transfiere los datos de 'asignacionalimento' a la tabla 'alimentos' (id_proveedor).
-- 2. Transfiere los atributos de 'calificacionalimento' a 'alimentos'.
-- 3. Transfiere 'pago' a 'facturaventa'.
-- 4. Elimina las 3 tablas inútiles para limpiar la arquitectura.
-- ==============================================================================

BEGIN; -- Iniciamos transacción segura

-- Eliminar vistas que dependen de las columnas viejas
DROP VIEW IF EXISTS reporte_alimentos_completo CASCADE;
DROP VIEW IF EXISTS reporte_vencimientos CASCADE;
DROP VIEW IF EXISTS reporte_stock_bajo CASCADE;
DROP VIEW IF EXISTS reporte_promociones CASCADE;

-- ------------------------------------------------------------------------------
-- PARTE 1: FUSIÓN EN LA TABLA 'alimentos'
-- ------------------------------------------------------------------------------
ALTER TABLE alimentos 
    ADD COLUMN id_proveedor INT,
    ADD COLUMN clase VARCHAR(50),
    ADD COLUMN nivel VARCHAR(50),
    ADD COLUMN manipulacion VARCHAR(50),
    ADD COLUMN conservacion VARCHAR(50);

-- Agregar la llave foránea
ALTER TABLE alimentos 
    ADD CONSTRAINT fk_alimentos_proveedor FOREIGN KEY (id_proveedor) REFERENCES proveedor(id_proveedor) ON DELETE CASCADE;

-- Mover el id_proveedor de asignacionalimento a alimentos
UPDATE alimentos a
SET id_proveedor = aa.id_proveedor
FROM asignacionalimento aa
WHERE a.id_alimento = aa.id_alimento;

-- Mover las calificaciones a alimentos
-- Nota: Usamos VARCHAR en la nueva estructura para evitar errores con ENUMS 
-- que no coinciden con las opciones del frontend de React.
UPDATE alimentos a
SET 
    clase = c.clase_alimento::VARCHAR,
    nivel = c.nivel::VARCHAR,
    manipulacion = c.manipulacion::VARCHAR,
    conservacion = c.conservacion::VARCHAR
FROM calificacionalimento c
WHERE a.id_calificacion_alimento = c.id_calificacion_alimento;

-- Eliminar la columna foránea vieja
ALTER TABLE alimentos DROP COLUMN id_calificacion_alimento CASCADE;

-- ------------------------------------------------------------------------------
-- PARTE 2: FUSIÓN EN LA TABLA 'facturaventa'
-- ------------------------------------------------------------------------------
ALTER TABLE facturaventa
    ADD COLUMN metodo_pago VARCHAR(50),
    ADD COLUMN entidad_bancaria VARCHAR(100);

-- Mover datos de pago a la factura
UPDATE facturaventa f
SET 
    metodo_pago = p.metodo_pago::VARCHAR,
    entidad_bancaria = p.entidad_bancaria
FROM pago p
WHERE f.id_pago = p.id_pago;

-- Eliminar la columna foránea vieja
ALTER TABLE facturaventa DROP COLUMN id_pago CASCADE;

-- ------------------------------------------------------------------------------
-- PARTE 3: ELIMINACIÓN DE LAS TABLAS INÚTILES
-- ------------------------------------------------------------------------------
DROP TABLE asignacionalimento;
DROP TABLE calificacionalimento;
DROP TABLE pago;

-- ------------------------------------------------------------------------------
-- PARTE 4: ELIMINACIÓN DE ENUMS OBSOLETOS
-- ------------------------------------------------------------------------------
DROP TYPE IF EXISTS clase_alimento_enum CASCADE;
DROP TYPE IF EXISTS nivel_prioridad_enum CASCADE;
DROP TYPE IF EXISTS tipo_manipulacion_enum CASCADE;
DROP TYPE IF EXISTS conservacion_enum CASCADE;
DROP TYPE IF EXISTS metodo_pago_enum CASCADE;
DROP TYPE IF EXISTS sino_enum CASCADE;

COMMIT;
