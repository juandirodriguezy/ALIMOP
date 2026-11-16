import { describe, it, expect, beforeEach, vi } from 'vitest';
import api from '../../services/api';

describe('Pruebas Unitarias - Interceptores de Axios (api.js)', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    const getRequestInterceptor = () => {
        return api.interceptors.request.handlers[0];
    };

    const getResponseInterceptor = () => {
        return api.interceptors.response.handlers[0];
    };

    it('agrega el header Authorization: Bearer <token> cuando existe token en localStorage', async () => {
        const fakeToken = 'jwt_token_12345';
        localStorage.setItem('token', fakeToken);

        const { fulfilled } = getRequestInterceptor();
        const config = { headers: {} };
        const result = await fulfilled(config);

        expect(result.headers.Authorization).toBe(`Bearer ${fakeToken}`);
    });

    it('no agrega el header Authorization si localStorage está vacío', async () => {
        const { fulfilled } = getRequestInterceptor();
        const config = { headers: {} };
        const result = await fulfilled(config);

        expect(result.headers.Authorization).toBeUndefined();
    });

    it('retorna la respuesta intacta si no hubo error', async () => {
        const { fulfilled } = getResponseInterceptor();
        const mockResponse = { status: 200, data: { alimentos: [] } };
        const result = await fulfilled(mockResponse);

        expect(result).toBe(mockResponse);
    });

    it('remueve el token de localStorage ante un error 401 (Sesión Expirada)', async () => {
        localStorage.setItem('token', 'token_a_expirar');
        const { rejected } = getResponseInterceptor();

        const error401 = {
            response: { status: 401, data: { message: 'Token expirado' } }
        };

        await expect(rejected(error401)).rejects.toEqual(error401);
        expect(localStorage.getItem('token')).toBeNull();
    });

    it('mantiene el token en localStorage ante otros errores como 500 o 404', async () => {
        const fakeToken = 'token_permanente';
        localStorage.setItem('token', fakeToken);
        const { rejected } = getResponseInterceptor();

        const error500 = {
            response: { status: 500, data: { message: 'Server error' } }
        };

        await expect(rejected(error500)).rejects.toEqual(error500);
        expect(localStorage.getItem('token')).toBe(fakeToken);
    });
});
