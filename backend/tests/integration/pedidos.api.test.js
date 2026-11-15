import { jest, describe, test, expect, beforeEach, afterAll } from '@jest/globals';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import { pool } from '../../src/config/database.js';

describe('Pruebas de Integración - API de Pedidos (/api/pedidos)', () => {
    const JWT_SECRET = process.env.JWT_SECRET || 'alimop_jwt_secret_key';

    const tokenCliente = jwt.sign(
        { id: 10, email: 'cliente10@alimop.com', tipo: 'Cliente' },
        JWT_SECRET,
        { expiresIn: '1h' }
    );

    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterAll(async () => {
        await pool.end();
    });

    describe('POST /api/pedidos/checkout', () => {

        test('Debe retornar 400 si el carrito viene vacío o no se envía', async () => {
            const res = await request(app)
                .post('/api/pedidos/checkout')
                .send({ cart: [] });

            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toMatch(/El carrito está vacío/i);
        });

        test('Debe procesar exitosamente un checkout con pago en efectivo (contraentrega)', async () => {
            const mockClient = {
                query: jest.fn().mockImplementation(async (sql, params) => {
                    if (sql.includes('INSERT INTO facturaventa')) {
                        return { rows: [{ id_factura_venta: 501 }] };
                    }
                    return { rows: [] };
                }),
                release: jest.fn()
            };

            jest.spyOn(pool, 'connect').mockResolvedValue(mockClient);

            const payload = {
                cart: [
                    { idAlimento: 1, precio: 5000, cantidadCompra: 2 },
                    { idAlimento: 2, precio: 3000, cantidadCompra: 1 }
                ],
                nombre: 'Juan Perez',
                direccion: 'Calle 100 # 15-20',
                telefono: '3001234567',
                metodoPago: 'efectivo',
                entidadBancaria: null,
                id_cliente: 10
            };

            const res = await request(app)
                .post('/api/pedidos/checkout')
                .set('Authorization', `Bearer ${tokenCliente}`)
                .send(payload);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.idFactura).toBe(501);
            expect(res.body.requierePagoExterno).toBe(false);

            // Verificar que se ejecutó la transacción
            expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
            expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });

        test('Debe procesar exitosamente un checkout con tarjeta y retornar URL de pasarela', async () => {
            const mockClient = {
                query: jest.fn().mockImplementation(async (sql) => {
                    if (sql.includes('INSERT INTO facturaventa')) {
                        return { rows: [{ id_factura_venta: 777 }] };
                    }
                    return { rows: [] };
                }),
                release: jest.fn()
            };

            jest.spyOn(pool, 'connect').mockResolvedValue(mockClient);

            const payload = {
                cart: [{ idAlimento: 4, precio: 15000, cantidadCompra: 1 }],
                nombre: 'Maria Gomez',
                direccion: 'Carrera 7 # 45-10',
                telefono: '3109876543',
                metodoPago: 'tarjeta',
                entidadBancaria: 'Bancolombia',
                id_cliente: 10
            };

            const res = await request(app)
                .post('/api/pedidos/checkout')
                .set('Authorization', `Bearer ${tokenCliente}`)
                .send(payload);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.idFactura).toBe(777);
            expect(res.body.requierePagoExterno).toBe(true);
            expect(res.body.redirectUrl).toContain('/pay/777');
        });
    });

    describe('POST /api/pedidos/webhook', () => {

        test('Debe actualizar el estado a "Pagado" cuando el status es "approved"', async () => {
            const spyQuery = jest.spyOn(pool, 'query').mockResolvedValue({ rows: [] });

            const res = await request(app)
                .post('/api/pedidos/webhook')
                .send({ id_factura: 501, status: 'approved' });

            expect(res.status).toBe(200);
            expect(spyQuery).toHaveBeenCalledWith(
                expect.stringContaining("UPDATE facturaventa SET estado = 'Pagado'"),
                [501]
            );
        });
    });

    describe('GET /api/pedidos/cliente/:idCliente', () => {

        test('Debe retornar 401 si no se envía token de autenticación', async () => {
            const res = await request(app).get('/api/pedidos/cliente/10');
            expect(res.status).toBe(401);
        });

        test('Debe retornar 403 si un cliente intenta consultar los pedidos de otro cliente', async () => {
            // El tokenCliente tiene id: 10, pero consulta el id 999
            const res = await request(app)
                .get('/api/pedidos/cliente/999')
                .set('Authorization', `Bearer ${tokenCliente}`);

            expect(res.status).toBe(403);
            expect(res.body.message).toMatch(/No autorizado/i);
        });

        test('Debe retornar la lista de pedidos cuando el cliente consulta su propio historial', async () => {
            const mockPedidos = [
                { id_factura_venta: 1, valor_total: 25000, estado: 'Pagado', metodo_pago: 'efectivo' },
                { id_factura_venta: 2, valor_total: 40000, estado: 'Entregado', metodo_pago: 'tarjeta' }
            ];

            jest.spyOn(pool, 'query').mockResolvedValueOnce({ rows: mockPedidos });

            const res = await request(app)
                .get('/api/pedidos/cliente/10')
                .set('Authorization', `Bearer ${tokenCliente}`);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.pedidos)).toBe(true);
            expect(res.body.pedidos.length).toBe(2);
            expect(res.body.pedidos[0].id_factura_venta).toBe(1);
        });
    });
});
