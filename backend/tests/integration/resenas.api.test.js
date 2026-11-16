import { jest, describe, test, expect, beforeEach, afterAll } from '@jest/globals';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import { pool } from '../../src/config/database.js';

describe('Pruebas de Integración - API de Reseñas (/api/resenas)', () => {
    const JWT_SECRET = process.env.JWT_SECRET || 'alimop_jwt_secret_key';

    const tokenCliente = jwt.sign(
        { id: 10, email: 'cliente@alimop.com', tipo: 'Cliente' },
        JWT_SECRET,
        { expiresIn: '1h' }
    );

    const tokenProveedor = jwt.sign(
        { id: 4, email: 'proveedor@alimop.com', tipo: 'Proveedor' },
        JWT_SECRET,
        { expiresIn: '1h' }
    );

    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterAll(async () => {
        await pool.end();
    });

    describe('POST /api/resenas', () => {
        test('Debe retornar 401 si no se envía token de autenticación', async () => {
            const res = await request(app)
                .post('/api/resenas')
                .send({ idProveedor: 4, calificacion: 5 });

            expect(res.status).toBe(401);
            expect(res.body.message).toMatch(/Token no proporcionado/i);
        });

        test('Debe retornar 403 si un usuario con rol Proveedor intenta dejar una reseña', async () => {
            const res = await request(app)
                .post('/api/resenas')
                .set('Authorization', `Bearer ${tokenProveedor}`)
                .send({ idProveedor: 4, calificacion: 5 });

            expect(res.status).toBe(403);
            expect(res.body.message).toMatch(/Solo los clientes pueden dejar reseñas/i);
        });

        test('Debe retornar 400 si falta el idProveedor o la calificación', async () => {
            const res = await request(app)
                .post('/api/resenas')
                .set('Authorization', `Bearer ${tokenCliente}`)
                .send({ comentario: 'Excelente comida' });

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/idProveedor y la calificación son obligatorios/i);
        });

        test('Debe retornar 400 si la calificación está fuera del rango 1-5', async () => {
            const res = await request(app)
                .post('/api/resenas')
                .set('Authorization', `Bearer ${tokenCliente}`)
                .send({ idProveedor: 4, calificacion: 6 });

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/número entero entre 1 y 5/i);
        });

        test('Debe retornar 404 si el proveedor especificado no existe', async () => {
            jest.spyOn(pool, 'query').mockResolvedValueOnce({ rows: [] });

            const res = await request(app)
                .post('/api/resenas')
                .set('Authorization', `Bearer ${tokenCliente}`)
                .send({ idProveedor: 9999, calificacion: 4 });

            expect(res.status).toBe(404);
            expect(res.body.message).toMatch(/proveedor especificado no existe/i);
        });

        test('Debe registrar exitosamente una reseña con calificación y comentario', async () => {
            jest.spyOn(pool, 'query')
                .mockResolvedValueOnce({ rows: [{ id_proveedor: 4 }] }) // provCheck
                .mockResolvedValueOnce({
                    rows: [{
                        idResena: 101,
                        idCliente: 10,
                        idProveedor: 4,
                        idFacturaVenta: null,
                        calificacion: 5,
                        comentario: 'Excelente producto y atención rápida.',
                        createdAt: new Date()
                    }]
                });

            const res = await request(app)
                .post('/api/resenas')
                .set('Authorization', `Bearer ${tokenCliente}`)
                .send({
                    idProveedor: 4,
                    calificacion: 5,
                    comentario: 'Excelente producto y atención rápida.'
                });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.resena.idResena).toBe(101);
            expect(res.body.resena.calificacion).toBe(5);
        });
    });

    describe('GET /api/resenas/proveedor/:idProveedor', () => {
        test('Debe retornar el listado de reseñas, promedio y desglose de estrellas', async () => {
            const mockResenas = [
                { idResena: 1, calificacion: 5, comentario: 'Muy bueno', fecha: '2026-11-16', cliente: 'Carlos' },
                { idResena: 2, calificacion: 4, comentario: 'Bueno', fecha: '2026-11-15', cliente: 'Ana' }
            ];

            jest.spyOn(pool, 'query').mockResolvedValueOnce({ rows: mockResenas });

            const res = await request(app).get('/api/resenas/proveedor/4');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.total).toBe(2);
            expect(res.body.promedio).toBe(4.5);
            expect(res.body.distribucion[5]).toBe(1);
            expect(res.body.distribucion[4]).toBe(1);
            expect(res.body.resenas).toHaveLength(2);
        });

        test('Debe retornar promedio 0 y array vacío si el proveedor no tiene opiniones', async () => {
            jest.spyOn(pool, 'query').mockResolvedValueOnce({ rows: [] });

            const res = await request(app).get('/api/resenas/proveedor/99');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.total).toBe(0);
            expect(res.body.promedio).toBe(0);
            expect(res.body.resenas).toEqual([]);
        });
    });

    describe('GET /api/resenas/mis-resenas', () => {
        test('Debe retornar 403 si un Cliente intenta consultar /mis-resenas de proveedor', async () => {
            const res = await request(app)
                .get('/api/resenas/mis-resenas')
                .set('Authorization', `Bearer ${tokenCliente}`);

            expect(res.status).toBe(403);
            expect(res.body.message).toMatch(/Solo los proveedores pueden consultar/i);
        });

        test('Debe retornar las reseñas del proveedor autenticado', async () => {
            const mockResenas = [
                { idResena: 1, calificacion: 5, comentario: 'Genial', fecha: '2026-11-16', cliente: 'David' }
            ];

            jest.spyOn(pool, 'query').mockResolvedValueOnce({ rows: mockResenas });

            const res = await request(app)
                .get('/api/resenas/mis-resenas')
                .set('Authorization', `Bearer ${tokenProveedor}`);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.promedio).toBe(5);
            expect(res.body.total).toBe(1);
        });
    });
});
