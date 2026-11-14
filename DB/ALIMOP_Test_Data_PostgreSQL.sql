-- ==============================================================================
-- ALIMOP - SCRIPT DE DATOS DE PRUEBA (Para PostgreSQL)
-- ==============================================================================
-- Este script inserta datos de prueba (clientes, proveedores, alimentos, etc.)
-- para revivir la funcionalidad del frontend.
-- Contraseña para todos los usuarios: 123456
-- ==============================================================================

-- 1. Limpiar datos existentes y reiniciar IDs (Seguro por si se corre varias veces)
TRUNCATE TABLE detalle_factura, facturaventa, pago, pqr, promociones, asignacionalimento, alimentos, calificacionalimento, proveedor, cliente RESTART IDENTITY CASCADE;

-- 2. Insertar Clientes
-- El hash generado con bcrypt corresponde a la contraseña: "123456"
INSERT INTO cliente (nombre_usuario, correo, contrasena) VALUES 
('Juan Perez', 'juan.cliente@gmail.com', '$2b$12$2bUFzn3oIfODjisBDQqUzek/Yznno.UQ2IeUqg2UHfWsF/YxuaUOy'),
('Ana Gomez', 'ana.cliente@gmail.com', '$2b$12$2bUFzn3oIfODjisBDQqUzek/Yznno.UQ2IeUqg2UHfWsF/YxuaUOy'),
('Carlos Ruiz', 'carlos.cliente@gmail.com', '$2b$12$2bUFzn3oIfODjisBDQqUzek/Yznno.UQ2IeUqg2UHfWsF/YxuaUOy');

-- 3. Insertar Proveedores
INSERT INTO proveedor (nombre_proveedor, correo, contrasena, nombre_establecimiento, direccion, telefono) VALUES
('Don Pedro', 'pedro.prov@gmail.com', '$2b$12$2bUFzn3oIfODjisBDQqUzek/Yznno.UQ2IeUqg2UHfWsF/YxuaUOy', 'Restaurante El Buen Sabor', 'Calle 45 # 12-34, Bogota', '3101234567'),
('Doña Maria', 'maria.prov@gmail.com', '$2b$12$2bUFzn3oIfODjisBDQqUzek/Yznno.UQ2IeUqg2UHfWsF/YxuaUOy', 'Fruteria La Cosecha', 'Carrera 7 # 45-67, Bogota', '3209876543'),
('Supermercado XYZ', 'contacto@xyz.com', '$2b$12$2bUFzn3oIfODjisBDQqUzek/Yznno.UQ2IeUqg2UHfWsF/YxuaUOy', 'Supermercados XYZ', 'Av. Boyaca # 80-20, Bogota', '3005556677');

-- 4. Insertar Calificaciones de Alimentos (Para relacionarlas con los alimentos)
INSERT INTO calificacionalimento (clase_alimento, nivel, manipulacion, tipo_manipulacion, conservacion) VALUES
('Natural', 'Prioritario', 'SI', 'Delicado', 'Frio'),
('Natural', 'Moderado', 'NO', 'Normal', 'Ambiente'),
('Procesado', 'Pasivo', 'NO', 'Duro', 'Ambiente'),
('Natural', 'Prioritario', 'SI', 'Delicado', 'Frio'),
('Procesado', 'Moderado', 'SI', 'Normal', 'Calor');

-- 5. Insertar Alimentos
-- Nota: Usamos las fechas relativas a hoy para que la logica de "vencimiento" aplique.
INSERT INTO alimentos (tipo_alimento, nombre, fecha_vencimiento, fecha_produccion, valor_unidad, cantidad, id_calificacion_alimento) VALUES
('Proteina', 'Pechuga de Pollo Fresca', CURRENT_DATE + INTERVAL '2 days', CURRENT_DATE - INTERVAL '1 day', 15000.00, 10, 1),
('Verdura', 'Caja de Tomates Chonto', CURRENT_DATE + INTERVAL '4 days', CURRENT_DATE - INTERVAL '2 days', 5000.00, 25, 2),
('Enlatado', 'Lata de Atun', CURRENT_DATE + INTERVAL '365 days', CURRENT_DATE - INTERVAL '30 days', 7500.00, 50, 3),
('Fruta', 'Banano Criollo (Racimo)', CURRENT_DATE + INTERVAL '3 days', CURRENT_DATE - INTERVAL '1 day', 3500.00, 15, 1),
('Bebida', 'Jugo de Naranja Natural', CURRENT_DATE + INTERVAL '1 day', CURRENT_DATE, 4000.00, 20, 4),
('Grano', 'Bolsa de Lentejas 1KG', CURRENT_DATE + INTERVAL '180 days', CURRENT_DATE - INTERVAL '60 days', 4500.00, 40, 3);

-- 6. Asignar Alimentos a Proveedores
-- Don Pedro (id=1) vende Pollo (1) y Lentejas (6)
INSERT INTO asignacionalimento (id_proveedor, id_alimento) VALUES
(1, 1), (1, 6);

-- Doña Maria (id=2) vende Tomates (2), Banano (4) y Jugo (5)
INSERT INTO asignacionalimento (id_proveedor, id_alimento) VALUES
(2, 2), (2, 4), (2, 5);

-- Supermercado XYZ (id=3) vende Atún (3)
INSERT INTO asignacionalimento (id_proveedor, id_alimento) VALUES
(3, 3);

-- 7. Insertar Pagos de prueba
INSERT INTO pago (valor_pago, metodo_pago, entidad_bancaria) VALUES
(15000.00, 'Efectivo', NULL),
(10000.00, 'Credito', 'Bancolombia'),
(7500.00, 'Credito', 'Davivienda');

-- 8. Insertar Facturas de prueba (relacionando clientes y pagos)
INSERT INTO facturaventa (fecha, valor_total, iva, descuento, id_cliente, id_pago) VALUES
(CURRENT_TIMESTAMP - INTERVAL '2 days', 15000.00, 0.00, 0.00, 1, 1),
(CURRENT_TIMESTAMP - INTERVAL '1 day', 10000.00, 0.00, 0.00, 2, 2),
(CURRENT_TIMESTAMP, 7500.00, 0.00, 0.00, 3, 3);

-- 9. Insertar Detalles de factura
INSERT INTO detalle_factura (id_factura_venta, id_alimento, cantidad, precio_unitario) VALUES
(1, 1, 1, 15000.00), -- Juan compró 1 Pechuga
(2, 2, 2, 5000.00),  -- Ana compró 2 Tomates
(3, 3, 1, 7500.00);  -- Carlos compró 1 Atún

-- 10. Insertar algunas PQR
INSERT INTO pqr (calificacion, fecha, descripcion, id_cliente) VALUES
('Excelente', CURRENT_DATE - INTERVAL '1 day', 'Muy buena la pechuga, en perfecto estado.', 1),
('Bueno', CURRENT_DATE, 'Los tomates llegaron bien, uno un poco magullado.', 2);

-- 11. Insertar algunas Ofertas / Promociones
INSERT INTO promociones (fecha_inicio, fecha_fin, descuento, precio_final, id_alimento) VALUES
(CURRENT_DATE, CURRENT_DATE + INTERVAL '2 days', 20.00, 12000.00, 1), -- Pollo en promocion
(CURRENT_DATE, CURRENT_DATE + INTERVAL '1 day', 50.00, 2000.00, 5);  -- Jugo a mitad de precio

SELECT '¡Datos de prueba inyectados exitosamente!' AS resultado;
