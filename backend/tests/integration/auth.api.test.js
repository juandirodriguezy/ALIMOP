import { jest, describe, test, expect, beforeEach, afterAll } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import { pool } from '../../src/config/database.js';

describe('Pruebas de Integración - API de Autenticación (/api/auth)', () => {
    const JWT_SECRET = process.env.JWT_SECRET || 'alimop_jwt_secret_key';

    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterAll(async () => {
        await pool.end();
    });

    describe('POST /api/auth/login', () => {

        test('Debe retornar 400 si falta el email o la contraseña', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ email: 'test@alimop.com' }); // sin password

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/Email y contraseña requeridos/i);
        });

        test('Debe autenticar exitosamente a un Cliente con credenciales válidas', async () => {
            const passwordPlana = 'secreto123';
            const passwordHash = await bcrypt.hash(passwordPlana, 10);

            const mockCliente = {
                id_cliente: 1,
                nombre_usuario: 'Carlos Gomez',
                correo: 'carlos@alimop.com',
                contrasena: passwordHash
            };

            // Simular que pool.query encuentra al cliente
            jest.spyOn(pool, 'query').mockImplementationOnce(async (sql, params) => {
                if (sql.includes('SELECT * FROM cliente WHERE correo = $1')) {
                    return { rows: [mockCliente] };
                }
                return { rows: [] };
            });

            const res = await request(app)
                .post('/api/auth/login')
                .send({ email: 'carlos@alimop.com', password: passwordPlana });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body).toHaveProperty('token');
            expect(res.body.user).toBeDefined();
            expect(res.body.user.id).toBe(1);
            expect(res.body.user.email).toBe('carlos@alimop.com');
            expect(res.body.user.tipo).toBe('Cliente');
        });

        test('Debe autenticar exitosamente a un Proveedor si no está en la tabla cliente', async () => {
            const passwordPlana = 'proveedorPass';
            const passwordHash = await bcrypt.hash(passwordPlana, 10);

            const mockProveedor = {
                id_proveedor: 99,
                nombre_proveedor: 'Distribuidora San Juan',
                correo: 'contacto@sanjuan.com',
                contrasena: passwordHash
            };

            // Primera query (cliente) retorna vacío, segunda query (proveedor) retorna el mock
            jest.spyOn(pool, 'query')
                .mockImplementationOnce(async () => ({ rows: [] })) // cliente no existe
                .mockImplementationOnce(async () => ({ rows: [mockProveedor] })); // proveedor existe

            const res = await request(app)
                .post('/api/auth/login')
                .send({ email: 'contacto@sanjuan.com', password: passwordPlana });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body).toHaveProperty('token');
            expect(res.body.user.id).toBe(99);
            expect(res.body.user.tipo).toBe('Proveedor');
        });

        test('Debe retornar 401 si la contraseña es incorrecta', async () => {
            const hashReal = await bcrypt.hash('claveCorrecta', 10);
            const mockCliente = {
                id_cliente: 1,
                nombre_usuario: 'Ana Perez',
                correo: 'ana@alimop.com',
                contrasena: hashReal
            };

            jest.spyOn(pool, 'query').mockImplementationOnce(async () => ({ rows: [mockCliente] }));

            const res = await request(app)
                .post('/api/auth/login')
                .send({ email: 'ana@alimop.com', password: 'claveIncorrectaEquivocada' });

            expect(res.status).toBe(401);
            expect(res.body.message).toMatch(/Credenciales inválidas/i);
        });

        test('Debe retornar 401 si el usuario no existe ni como cliente ni como proveedor', async () => {
            jest.spyOn(pool, 'query')
                .mockImplementationOnce(async () => ({ rows: [] })) // no cliente
                .mockImplementationOnce(async () => ({ rows: [] })); // no proveedor

            const res = await request(app)
                .post('/api/auth/login')
                .send({ email: 'fantasma@noexiste.com', password: 'cualquiercosa' });

            expect(res.status).toBe(401);
            expect(res.body.message).toMatch(/Usuario no encontrado/i);
        });
    });

    describe('POST /api/auth/registroCliente', () => {

        test('Debe retornar 400 si faltan campos requeridos en el registro', async () => {
            const res = await request(app)
                .post('/api/auth/registroCliente')
                .send({ Regnombre: 'Pedro' }); // falta email y password

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/Todos los campos son requeridos/i);
        });

        test('Debe retornar 400 si el correo ya está registrado', async () => {
            jest.spyOn(pool, 'query').mockImplementationOnce(async () => ({
                rows: [{ id_cliente: 5 }] // ya existe
            }));

            const res = await request(app)
                .post('/api/auth/registroCliente')
                .send({
                    Regnombre: 'Pedro',
                    Regemail: 'existente@alimop.com',
                    Regpassword: 'passwordSeguro123'
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/El correo ya está registrado/i);
        });

        test('Debe registrar exitosamente a un nuevo cliente y retornar token JWT', async () => {
            const nuevoUsuario = {
                id_cliente: 15,
                nombre_usuario: 'Laura Rios',
                correo: 'laura@alimop.com'
            };

            jest.spyOn(pool, 'query')
                .mockImplementationOnce(async () => ({ rows: [] })) // Correo no existe
                .mockImplementationOnce(async () => ({ rows: [nuevoUsuario] })); // INSERT RETURNING

            const res = await request(app)
                .post('/api/auth/registroCliente')
                .send({
                    Regnombre: 'Laura Rios',
                    Regemail: 'laura@alimop.com',
                    Regpassword: 'passwordValido123'
                });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body).toHaveProperty('token');
            expect(res.body.user.id).toBe(15);
            expect(res.body.user.tipo).toBe('Cliente');
        });
    });

    describe('GET /api/auth/verify', () => {

        test('Debe retornar 401 si no se provee token en verify', async () => {
            const res = await request(app).get('/api/auth/verify');
            expect(res.status).toBe(401);
        });

        test('Debe verificar exitosamente el token del usuario en sesión', async () => {
            const token = jwt.sign(
                { id: 22, email: 'verificado@alimop.com', tipo: 'Cliente' },
                JWT_SECRET,
                { expiresIn: '1h' }
            );

            const mockCliente = {
                id_cliente: 22,
                nombre_usuario: 'Usuario Verificado',
                correo: 'verificado@alimop.com'
            };

            jest.spyOn(pool, 'query').mockImplementationOnce(async () => ({
                rows: [mockCliente]
            }));

            const res = await request(app)
                .get('/api/auth/verify')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.user.id).toBe(22);
        });
    });
});
