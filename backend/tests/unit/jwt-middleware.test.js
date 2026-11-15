import { jest, describe, test, expect } from '@jest/globals';
import jwt from 'jsonwebtoken';
import { verificarJWT } from '../../src/routes/Auth.api.routes.js';

describe('Pruebas Unitarias - Middleware verificarJWT', () => {
    const JWT_SECRET = process.env.JWT_SECRET || 'alimop_jwt_secret_key';

    const mockResponse = () => {
        const res = {};
        res.status = jest.fn().mockReturnValue(res);
        res.json = jest.fn().mockReturnValue(res);
        return res;
    };

    test('Debe retornar 401 si no se envía la cabecera Authorization', () => {
        const req = { headers: {} };
        const res = mockResponse();
        const next = jest.fn();

        verificarJWT(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Token no proporcionado' });
        expect(next).not.toHaveBeenCalled();
    });

    test('Debe retornar 401 si la cabecera Authorization no tiene token (solo "Bearer")', () => {
        const req = { headers: { authorization: 'Bearer' } };
        const res = mockResponse();
        const next = jest.fn();

        verificarJWT(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Token no proporcionado' });
        expect(next).not.toHaveBeenCalled();
    });

    test('Debe retornar 401 si el token es inválido o corrupto', () => {
        const req = { headers: { authorization: 'Bearer token_invalido_xyz_123' } };
        const res = mockResponse();
        const next = jest.fn();

        verificarJWT(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Token inválido o expirado' });
        expect(next).not.toHaveBeenCalled();
    });

    test('Debe retornar 401 si el token fue firmado con una clave secreta distinta', () => {
        const fakeToken = jwt.sign({ id: 99, email: 'hacker@test.com' }, 'clave_secreta_falsa_999');
        const req = { headers: { authorization: `Bearer ${fakeToken}` } };
        const res = mockResponse();
        const next = jest.fn();

        verificarJWT(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Token inválido o expirado' });
        expect(next).not.toHaveBeenCalled();
    });

    test('Debe retornar 401 si el token ya expiró', () => {
        // Token expirado hace 10 segundos
        const expiredToken = jwt.sign(
            { id: 1, email: 'usuario@test.com' },
            JWT_SECRET,
            { expiresIn: '-10s' }
        );
        const req = { headers: { authorization: `Bearer ${expiredToken}` } };
        const res = mockResponse();
        const next = jest.fn();

        verificarJWT(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Token inválido o expirado' });
        expect(next).not.toHaveBeenCalled();
    });

    test('Debe llamar a next() y adjuntar req.user si el token es válido', () => {
        const payload = { id: 42, email: 'cliente@alimop.com', tipo: 'Cliente' };
        const validToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

        const req = { headers: { authorization: `Bearer ${validToken}` } };
        const res = mockResponse();
        const next = jest.fn();

        verificarJWT(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(req.user).toBeDefined();
        expect(req.user.id).toBe(payload.id);
        expect(req.user.email).toBe(payload.email);
        expect(req.user.tipo).toBe(payload.tipo);
        expect(res.status).not.toHaveBeenCalled();
    });
});
