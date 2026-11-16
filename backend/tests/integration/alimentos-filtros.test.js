import { jest, describe, test, expect, beforeEach, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../../app.js';
import { pool } from '../../src/config/database.js';

describe('Pruebas de Integración - Filtros Avanzados de Alimentos (/api/alimentos)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterAll(async () => {
        await pool.end();
    });

    test('Debe consultar alimentos disponibles sin filtros y retornar hasta 50 resultados', async () => {
        const mockRows = [
            { idAlimento: 1, nombre: 'Queso', categoria: 'Lacteo', precio: 5000, cantidad: 10, nombreEstablecimiento: 'Lácteos El Campo' }
        ];

        jest.spyOn(pool, 'query').mockImplementationOnce(async (sql, values) => {
            expect(sql).toContain('LIMIT 50');
            expect(sql).toContain('cantidad > 0');
            return { rows: mockRows };
        });

        const res = await request(app).get('/api/alimentos');

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].nombre).toBe('Queso');
        expect(res.body[0].nombreEstablecimiento).toBe('Lácteos El Campo');
    });

    test('Debe aplicar filtro por categoría (tipo_alimento) con parámetros seguros', async () => {
        jest.spyOn(pool, 'query').mockImplementationOnce(async (sql, values) => {
            expect(sql).toContain('tipo_alimento::text =');
            expect(values).toContain('Verdura');
            return { rows: [] };
        });

        const res = await request(app).get('/api/alimentos?categoria=Verdura');
        expect(res.status).toBe(200);
    });

    test('Debe aplicar filtros por rango de precio mínimo y máximo', async () => {
        jest.spyOn(pool, 'query').mockImplementationOnce(async (sql, values) => {
            expect(sql).toContain('valor_unidad >=');
            expect(sql).toContain('valor_unidad <=');
            expect(values).toContain(2000);
            expect(values).toContain(10000);
            return { rows: [] };
        });

        const res = await request(app).get('/api/alimentos?minPrecio=2000&maxPrecio=10000');
        expect(res.status).toBe(200);
    });

    test('Debe aplicar filtro por clase (Premium, Estándar, Económica)', async () => {
        jest.spyOn(pool, 'query').mockImplementationOnce(async (sql, values) => {
            expect(sql).toContain('clase ILIKE');
            expect(values).toContain('Premium');
            return { rows: [] };
        });

        const res = await request(app).get('/api/alimentos?clase=Premium');
        expect(res.status).toBe(200);
    });

    test('Debe aplicar ordenamiento por menor precio (precio_asc)', async () => {
        jest.spyOn(pool, 'query').mockImplementationOnce(async (sql) => {
            expect(sql).toContain('ORDER BY a.valor_unidad ASC');
            return { rows: [] };
        });

        const res = await request(app).get('/api/alimentos?orden=precio_asc');
        expect(res.status).toBe(200);
    });

    test('Debe aplicar ordenamiento por fecha de vencimiento (vencimiento_asc)', async () => {
        jest.spyOn(pool, 'query').mockImplementationOnce(async (sql) => {
            expect(sql).toContain('ORDER BY a.fecha_vencimiento ASC');
            return { rows: [] };
        });

        const res = await request(app).get('/api/alimentos?orden=vencimiento_asc');
        expect(res.status).toBe(200);
    });
});
