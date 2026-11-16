-- ============================================================
-- Migración: Creación de la tabla 'resenas' para ALIMOP
-- ============================================================

CREATE TABLE IF NOT EXISTS resenas (
    id_resena SERIAL PRIMARY KEY,
    id_cliente INT NOT NULL REFERENCES cliente(id_cliente) ON DELETE CASCADE,
    id_proveedor INT NOT NULL REFERENCES proveedor(id_proveedor) ON DELETE CASCADE,
    id_factura_venta INT REFERENCES facturaventa(id_factura_venta) ON DELETE SET NULL,
    calificacion INT NOT NULL CHECK (calificacion >= 1 AND calificacion <= 5),
    comentario TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Índices para optimizar las consultas de reseñas por proveedor y cliente
CREATE INDEX IF NOT EXISTS idx_resenas_proveedor ON resenas(id_proveedor);
CREATE INDEX IF NOT EXISTS idx_resenas_cliente ON resenas(id_cliente);
