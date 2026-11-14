-- ============================================================
-- ALIMOP — Datos de Prueba para PostgreSQL
-- Adaptado del backup MySQL (ALIMOP-BackupV2.sql)
-- ============================================================
--
-- INSTRUCCIONES:
-- 1. Ejecutar PRIMERO el esquema: ALIMOP_PostgreSQL.sql
-- 2. Luego ejecutar este archivo para insertar los datos
--
-- NOTA: Todas las contraseñas son "password123" hasheadas con bcrypt (12 rounds)
-- ============================================================

-- Deshabilitar triggers temporalmente para inserción masiva
SET session_replication_role = 'replica';

-- ────────────────────────────────────────────────────────────
-- 1. calificacionalimento (10 registros)
-- Sin dependencias
-- ────────────────────────────────────────────────────────────

INSERT INTO calificacionalimento (id_calificacion_alimento, clase_alimento, nivel, manipulacion, tipo_manipulacion, conservacion) VALUES
(1,  'Natural',   'Prioritario', 'SI', 'Normal',   'Frio'),
(2,  'Procesado', 'Pasivo',      'NO', 'Duro',     'Ambiente'),
(3,  'Natural',   'Moderado',    'NO', 'Normal',   'Frio'),
(4,  'Procesado', 'Pasivo',      'SI', 'Duro',     'Ambiente'),
(5,  'Natural',   'Prioritario', 'SI', 'Delicado', 'Calor'),
(6,  'Procesado', 'Moderado',    'NO', 'Duro',     'Ambiente'),
(7,  'Natural',   'Moderado',    'SI', 'Delicado', 'Frio'),
(8,  'Natural',   'Prioritario', 'NO', 'Normal',   'Ambiente'),
(9,  'Procesado', 'Pasivo',      'NO', 'Normal',   'Ambiente'),
(10, 'Procesado', 'Pasivo',      'SI', 'Delicado', 'Ambiente');

-- Actualizar secuencia
SELECT setval('calificacionalimento_id_calificacion_alimento_seq', (SELECT MAX(id_calificacion_alimento) FROM calificacionalimento));

-- ────────────────────────────────────────────────────────────
-- 2. pago (10 registros)
-- Sin dependencias
-- NOTA: entidad_bancaria = NULL para pagos en Efectivo
--       (restricción chk_entidad_bancaria)
-- ────────────────────────────────────────────────────────────

INSERT INTO pago (id_pago, valor_pago, metodo_pago, entidad_bancaria) VALUES
(1,  53600.00,  'Credito',  'Bancolombia'),
(2,  154900.00, 'Efectivo', NULL),
(3,  219800.00, 'Efectivo', NULL),
(4,  21000.00,  'Credito',  'Banco Popular'),
(5,  49510.00,  'Credito',  'Banco de Occidente'),
(6,  67450.00,  'Credito',  'Banco Citybank'),
(7,  252968.00, 'Efectivo', NULL),
(8,  217988.00, 'Efectivo', NULL),
(9,  186010.00, 'Credito',  'Banco Falabella'),
(10, 123136.00, 'Efectivo', NULL);

-- Actualizar secuencia
SELECT setval('pago_id_pago_seq', (SELECT MAX(id_pago) FROM pago));

-- ────────────────────────────────────────────────────────────
-- 3. cliente (13 registros)
-- Contraseñas: bcrypt hash de "password123"
-- ────────────────────────────────────────────────────────────

INSERT INTO cliente (id_cliente, correo, contrasena, nombre_usuario) VALUES
(1,  'jaimeCaromero0@hotmail.com',      '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'jaimeC0'),
(2,  'EIglesiasS@gmail.com',            '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'elisaG'),
(3,  'RRislas21@yahoo.com',             '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'rislas21'),
(4,  'EstebaApuentes@outlook.com',      '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'estebAp'),
(5,  'AliciaFlorezP@gmail.com',         '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'aliFP'),
(6,  'JhonFranRuiz@outlook.com',        '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'jFranR'),
(7,  'lcastillom@yahoo.com',            '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'lcastillo'),
(8,  'patiCostag20@gamil.com',          '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'patiC20'),
(9,  'Elizabethceju@hotmail.com',       '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'eliceju'),
(10, 'AlbertocFerreira@gmail.com',      '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'alFerreira'),
(11, 'santi1@yahoo.com',                '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'Santiago'),
(12, 'juandi@gmail.com',                '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'Juan Diego'),
(13, 'maria@empresa.com',               '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'Maria');

-- Actualizar secuencia
SELECT setval('cliente_id_cliente_seq', (SELECT MAX(id_cliente) FROM cliente));

-- ────────────────────────────────────────────────────────────
-- 4. proveedor (11 registros)
-- Contraseñas: bcrypt hash de "password123"
-- ────────────────────────────────────────────────────────────

INSERT INTO proveedor (id_proveedor, nombre_proveedor, correo, contrasena, nombre_establecimiento, direccion, telefono) VALUES
(1,  'Cecilia Castañeda Velandia',     'cecilia.castaneda@empresa.com',   '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'La Esquinita Viva',      'Calle 64c #14-c40',   '3104564389'),
(2,  'Andres Castillo Garcia',          'andres.castillo@empresa.com',     '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'El Rincón del Trébol',   'Carrera 7 #20-b34',   '3124576754'),
(3,  'Maria Leon Rojas',                'maria.leon@empresa.com',          '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'Casa Auroral',           'Carrera 9 #14-24',    '3137744087'),
(4,  'Jesus Casas Yepez',               'jesus.casas@empresa.com',         '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'Mercadito Andante',      'Calle 125 #20-18',    '3157578512'),
(5,  'Gabriel Romero Hernandez',         'gabriel.romero@empresa.com',      '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'Tienda Bruma Clara',     'Calle 100b #10-22',   '3218608448'),
(6,  'Carlos Rodriguez Castro',          'carlos.rodriguez@empresa.com',    '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'El Portalito Urbano',    'Calle 54bis #12-c30', '3186268821'),
(7,  'Mariana Espitia Gomez',            'mariana.espitia@empresa.com',     '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'Sabores del Callejón',   'Carrera 8 #10-14',    '3112004996'),
(8,  'Paula Garzon Cardona',             'paula.garzon@empresa.com',        '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'Luz y Madera',           'Calle 122 #16-b32',   '3157448056'),
(9,  'Jose Cardoso Ibanez',              'jose.cardoso@empresa.com',        '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'El Nido Comercial',      'Calle 125 #20-16',    '3176578510'),
(10, 'Catalina Benavidez Gonzales',      'catalina.benavidez@empresa.com',  '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'La Ventana Verde',       'Carrera 5 #14-28',    '3143248003'),
(11, 'Juan Diego 2',                     'juandi2@gmail.com',               '$2b$12$jzyOgHuMIdesdpwFeuCWjek3QR/w58JOmRyceHnkSXTnunE63oMc.', 'EntrePues',              'Calle 54 #20-48',     '3216570089');

-- Actualizar secuencia
SELECT setval('proveedor_id_proveedor_seq', (SELECT MAX(id_proveedor) FROM proveedor));

-- ────────────────────────────────────────────────────────────
-- 5. alimentos (12 registros)
-- NOTA: idFacturaVenta del MySQL se eliminó; la relación
--       alimento↔factura ahora va en detalle_factura
-- ────────────────────────────────────────────────────────────

INSERT INTO alimentos (id_alimento, tipo_alimento, nombre, fecha_vencimiento, fecha_produccion, valor_unidad, cantidad, id_calificacion_alimento) VALUES
(1,  'Proteina',  'Pechuga de pollo',          '2025-06-15', '2024-09-16', 18900.00, 4,  1),
(2,  'Fruta',     'Platano maduro',             '2025-04-19', '2025-04-01', 3780.00,  5,  2),
(3,  'Bebida',    'Gaterorade 550ml',           '2024-02-10', '2023-03-26', 3620.00,  5,  3),
(4,  'Otros',     'Todo Rico BBQ 45g',          '2024-05-12', '2024-02-10', 2800.00,  6,  4),
(5,  'Otros',     'Miel 350g',                  '2025-01-30', '2020-08-01', 9950.00,  2,  5),
(6,  'Otros',     'Chocolatina Jet 12g',        '2025-02-13', '2024-10-06', 950.00,   12, 6),
(7,  'Lacteo',    'Leche Entera 1L',            '2024-10-19', '2024-10-11', 4000.00,  6,  7),
(8,  'Grano',     'Arroz 1kg',                  '2025-01-15', '2023-07-26', 4850.00,  3,  8),
(9,  'Enlatado',  'Duraznos en almibar 820g',   '2025-11-02', '2022-10-29', 10650.00, 1,  9),
(10, 'Verdura',   'Pepino 500g',                '2024-08-20', '2024-08-14', 1000.00,  4,  10),
(11, 'Proteina',  'Costilla de cerdo',          '2026-06-01', NULL,          20000.00, 4,  3),
(12, 'Proteina',  'Carne',                      '2026-05-30', NULL,          20000.00, 1,  3);

-- Actualizar secuencia
SELECT setval('alimentos_id_alimento_seq', (SELECT MAX(id_alimento) FROM alimentos));

-- ────────────────────────────────────────────────────────────
-- 6. asignacionalimento (12 registros)
-- Relación N:M entre proveedor y alimento
-- MySQL IDs originales: proveedor 21 → ahora es 11
-- ────────────────────────────────────────────────────────────

INSERT INTO asignacionalimento (id_asignacion_alimento, id_proveedor, id_alimento) VALUES
(1,  1,  1),
(2,  2,  2),
(3,  3,  3),
(4,  4,  4),
(5,  5,  5),
(6,  6,  6),
(7,  7,  7),
(8,  8,  8),
(9,  9,  9),
(10, 10, 10),
(11, 11, 11),
(12, 1,  12);

-- Actualizar secuencia
SELECT setval('asignacionalimento_id_asignacion_alimento_seq', (SELECT MAX(id_asignacion_alimento) FROM asignacionalimento));

-- ────────────────────────────────────────────────────────────
-- 7. facturaventa (10 registros)
-- iva y descuento: convertidos de string ('19%') a DECIMAL (19.00)
-- ────────────────────────────────────────────────────────────

INSERT INTO facturaventa (id_factura_venta, fecha, valor_total, iva, descuento, id_cliente, id_pago) VALUES
(1,  '2020-01-09 17:03:43', 75600.00,  19.00, 10.00, 1,  1),
(2,  '2024-01-06 19:15:45', 18900.00,  19.00, 30.00, 2,  2),
(3,  '2022-07-08 14:57:17', 18100.00,  19.00, 25.00, 3,  3),
(4,  '2020-09-30 13:16:12', 16800.00,  19.00, 11.00, 4,  4),
(5,  '2022-07-17 06:49:56', 19900.00,  19.00, 16.00, 5,  5),
(6,  '2021-03-01 12:43:15', 11400.00,  19.00, 35.00, 6,  6),
(7,  '2020-06-12 13:48:33', 24000.00,  19.00, 13.00, 7,  7),
(8,  '2023-01-01 11:49:46', 14550.00,  19.00, 24.00, 8,  8),
(9,  '2021-12-07 07:42:57', 10650.00,  19.00, 27.00, 9,  9),
(10, '2019-12-23 17:46:43', 4000.00,   19.00, 17.00, 10, 10);

-- Actualizar secuencia
SELECT setval('facturaventa_id_factura_venta_seq', (SELECT MAX(id_factura_venta) FROM facturaventa));

-- ────────────────────────────────────────────────────────────
-- 8. detalle_factura (10 registros)
-- NUEVA tabla que reemplaza la FK idFacturaVenta en alimentos
-- Cada alimento original tenía un idFacturaVenta directo;
-- ahora esa relación se normaliza aquí
-- ────────────────────────────────────────────────────────────

INSERT INTO detalle_factura (id_detalle, id_factura_venta, id_alimento, cantidad, precio_unitario) VALUES
(1,  1,  1,  4, 18900.00),
(2,  2,  2,  5, 3780.00),
(3,  3,  3,  5, 3620.00),
(4,  4,  4,  6, 2800.00),
(5,  5,  5,  2, 9950.00),
(6,  6,  6,  12, 950.00),
(7,  7,  7,  6, 4000.00),
(8,  8,  8,  3, 4850.00),
(9,  9,  9,  1, 10650.00),
(10, 10, 10, 4, 1000.00);

-- Actualizar secuencia
SELECT setval('detalle_factura_id_detalle_seq', (SELECT MAX(id_detalle) FROM detalle_factura));

-- ────────────────────────────────────────────────────────────
-- 9. pqr (10 registros)
-- ────────────────────────────────────────────────────────────

INSERT INTO pqr (id_pqr, calificacion, fecha, descripcion, id_cliente) VALUES
(1,  'Regular',    '2021-12-02', '¿Cuando suele haber oferta sobre las verduras?', 1),
(2,  'Excelente',  '2024-05-09', 'Tienen los productos en excelentes condiciones.', 2),
(3,  'Bueno',      '2021-12-04', 'Los precios aqui son buenos', 3),
(4,  'Bueno',      '2021-10-03', 'El domicilio llego bastante rapido.', 4),
(5,  'Malo',       '2018-07-04', 'Mal servicio a los clientes', 5),
(6,  'Regular',    '2021-07-24', '¿El local hasta que horas esta abierto?', 6),
(7,  'Regular',    '2022-06-22', 'Algunos precios son un poco altos', 7),
(8,  'Malo',       '2019-02-03', 'No hay suficiente del producto que busco', 8),
(9,  'Excelente',  '2018-07-18', 'Excelente servicio, fueron muy amables', 9),
(10, 'Excelente',  '2023-11-24', 'La tienda esta en perfectas condiciones', 10);

-- Actualizar secuencia
SELECT setval('pqr_id_pqr_seq', (SELECT MAX(id_pqr) FROM pqr));

-- ────────────────────────────────────────────────────────────
-- 10. promociones (10 registros)
-- MySQL: fecha_inicio era DATE, hora separada → aquí TIMESTAMP
-- MySQL: descuento era string ('10%') → aquí DECIMAL (10.00)
-- ────────────────────────────────────────────────────────────

INSERT INTO promociones (id_promociones, fecha_inicio, fecha_fin, descuento, precio_final, id_alimento) VALUES
(1,  '2024-04-18 11:08:52', '2024-05-18 23:59:59', 10.00, 17010.00, 1),
(2,  '2023-04-23 16:34:59', '2023-05-23 23:59:59', 35.00, 2457.00,  2),
(3,  '2022-07-03 08:05:09', '2022-08-03 23:59:59', 0.00,  3620.00,  3),
(4,  '2024-01-29 08:02:53', '2024-02-28 23:59:59', 0.00,  2800.00,  4),
(5,  '2022-02-25 08:41:24', '2022-03-25 23:59:59', 0.00,  9950.00,  5),
(6,  '2020-03-20 09:41:48', '2020-04-20 23:59:59', 0.00,  950.00,   6),
(7,  '2019-03-09 09:30:06', '2019-04-09 23:59:59', 18.00, 3280.00,  7),
(8,  '2020-03-19 09:00:48', '2020-04-19 23:59:59', 0.00,  4850.00,  8),
(9,  '2019-09-19 11:26:44', '2019-10-19 23:59:59', 0.00,  10650.00, 9),
(10, '2023-12-17 20:07:03', '2024-01-17 23:59:59', 30.00, 700.00,   10);

-- Actualizar secuencia
SELECT setval('promociones_id_promociones_seq', (SELECT MAX(id_promociones) FROM promociones));

-- ────────────────────────────────────────────────────────────
-- Rehabilitar triggers
-- ────────────────────────────────────────────────────────────
SET session_replication_role = 'origin';

-- ════════════════════════════════════════════════════════════
-- VERIFICACIÓN: Ejecutar estas consultas para confirmar
-- ════════════════════════════════════════════════════════════
--
-- SELECT 'calificacionalimento' AS tabla, COUNT(*) AS registros FROM calificacionalimento
-- UNION ALL SELECT 'cliente', COUNT(*) FROM cliente
-- UNION ALL SELECT 'proveedor', COUNT(*) FROM proveedor
-- UNION ALL SELECT 'pago', COUNT(*) FROM pago
-- UNION ALL SELECT 'alimentos', COUNT(*) FROM alimentos
-- UNION ALL SELECT 'asignacionalimento', COUNT(*) FROM asignacionalimento
-- UNION ALL SELECT 'facturaventa', COUNT(*) FROM facturaventa
-- UNION ALL SELECT 'detalle_factura', COUNT(*) FROM detalle_factura
-- UNION ALL SELECT 'pqr', COUNT(*) FROM pqr
-- UNION ALL SELECT 'promociones', COUNT(*) FROM promociones;
--
-- Resultado esperado:
-- calificacionalimento  | 10
-- cliente               | 13
-- proveedor             | 11
-- pago                  | 10
-- alimentos             | 12
-- asignacionalimento    | 12
-- facturaventa          | 10
-- detalle_factura       | 10
-- pqr                   | 10
-- promociones           | 10
--
-- Login de prueba:
--   Email: cecilia.castaneda@empresa.com
--   Password: password123
--   Tipo: Proveedor
--
--   Email: jaimeCaromero0@hotmail.com
--   Password: password123
--   Tipo: Cliente
-- ════════════════════════════════════════════════════════════
