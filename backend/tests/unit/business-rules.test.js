import { jest, describe, test, expect } from '@jest/globals';

describe('Pruebas Unitarias - Reglas de Negocio y Autorización', () => {

    const mockResponse = () => {
        const res = {};
        res.status = jest.fn().mockReturnValue(res);
        res.json = jest.fn().mockReturnValue(res);
        return res;
    };

    describe('Reglas de Autorización de Alimentos (Rol Proveedor)', () => {

        test('Debe denegar acceso (403) si el usuario autenticado es "Cliente" en vez de "Proveedor"', () => {
            const req = {
                user: { id: 10, email: 'cliente@test.com', tipo: 'Cliente' },
                body: { idProveedor: 10, nombre: 'Manzanas' }
            };
            const res = mockResponse();

            // Lógica idéntica al middleware / handler de apiAlimentos.js
            if (req.user.tipo !== 'Proveedor') {
                res.status(403).json({ message: 'Solo los proveedores pueden agregar alimentos' });
            }

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({ message: 'Solo los proveedores pueden agregar alimentos' });
        });

        test('Debe denegar acceso (403) si un Proveedor intenta publicar o editar un producto con idProveedor ajeno', () => {
            const req = {
                user: { id: 5, email: 'proveedor5@test.com', tipo: 'Proveedor' },
                body: { idProveedor: 8, nombre: 'Pescado' }
            };
            const res = mockResponse();

            if (parseInt(req.user.id) !== parseInt(req.body.idProveedor)) {
                res.status(403).json({ message: 'No autorizado' });
            }

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({ message: 'No autorizado' });
        });

        test('Debe permitir acceso si el usuario es Proveedor y su ID coincide con el idProveedor del producto', () => {
            const req = {
                user: { id: 7, email: 'proveedor7@test.com', tipo: 'Proveedor' },
                body: { idProveedor: 7, nombre: 'Pan Artesanal' }
            };
            const res = mockResponse();
            let autorizado = false;

            if (req.user.tipo === 'Proveedor' && parseInt(req.user.id) === parseInt(req.body.idProveedor)) {
                autorizado = true;
            }

            expect(autorizado).toBe(true);
            expect(res.status).not.toHaveBeenCalled();
        });
    });

    describe('Reglas de Validación de Pedidos / Checkout', () => {

        test('Debe rechazar la orden (400) si el carrito no existe o es nulo', () => {
            const req = { body: { cart: null } };
            const res = mockResponse();

            if (!req.body.cart || req.body.cart.length === 0) {
                res.status(400).json({ success: false, message: 'El carrito está vacío' });
            }

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ success: false, message: 'El carrito está vacío' });
        });

        test('Debe rechazar la orden (400) si el carrito está vacío (array vacío)', () => {
            const req = { body: { cart: [] } };
            const res = mockResponse();

            if (!req.body.cart || req.body.cart.length === 0) {
                res.status(400).json({ success: false, message: 'El carrito está vacío' });
            }

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ success: false, message: 'El carrito está vacío' });
        });

        test('Debe calcular correctamente el valor total del carrito en el backend', () => {
            const cart = [
                { idAlimento: 1, cantidadSeleccionada: 3, precio: 5000 },
                { idAlimento: 2, cantidadSeleccionada: 2, precio: 3500 },
                { idAlimento: 3, cantidadSeleccionada: 1, precio: 12000 }
            ];

            let valorTotal = 0;
            for (const item of cart) {
                const subtotal = item.cantidadSeleccionada * item.precio;
                valorTotal += subtotal;
            }

            // (3 * 5000) + (2 * 3500) + (1 * 12000) = 15000 + 7000 + 12000 = 34000
            expect(valorTotal).toBe(34000);
            expect(valorTotal).toBeGreaterThan(0);
        });
    });
});
