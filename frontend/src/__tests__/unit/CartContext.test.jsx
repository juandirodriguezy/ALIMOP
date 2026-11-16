import React, { useContext } from 'react';
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { CartContext, CartProvider } from '../../context/CartContext';

const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;

describe('Pruebas Unitarias - CartContext', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('inicia con un carrito vacío si no hay datos en localStorage', () => {
        const { result } = renderHook(() => React.useContext(CartContext), { wrapper });
        expect(result.current.cart).toEqual([]);
        expect(result.current.cartItemCount).toBe(0);
        expect(result.current.cartTotal).toBe(0);
    });

    it('carga datos existentes desde localStorage al inicializar', () => {
        const preexistente = [
            { idAlimento: 10, nombre: 'Manzana', valorUnidad: 1500, cantidadCompra: 2 }
        ];
        localStorage.setItem('alimop_cart', JSON.stringify(preexistente));

        const { result } = renderHook(() => React.useContext(CartContext), { wrapper });
        expect(result.current.cart).toHaveLength(1);
        expect(result.current.cart[0].nombre).toBe('Manzana');
        expect(result.current.cartItemCount).toBe(2);
        expect(result.current.cartTotal).toBe(3000);
    });

    it('agrega un nuevo producto al carrito exitosamente', () => {
        const { result } = renderHook(() => React.useContext(CartContext), { wrapper });
        const producto = { idAlimento: 1, nombre: 'Pan Artesanal', valorUnidad: 2000 };

        act(() => {
            result.current.addToCart(producto, 2);
        });

        expect(result.current.cart).toHaveLength(1);
        expect(result.current.cart[0]).toEqual({
            ...producto,
            cantidadCompra: 2
        });
        expect(result.current.cartItemCount).toBe(2);
        expect(result.current.cartTotal).toBe(4000);
    });

    it('incrementa la cantidad al agregar un producto que ya estaba en el carrito', () => {
        const { result } = renderHook(() => React.useContext(CartContext), { wrapper });
        const producto = { idAlimento: 1, nombre: 'Pan Artesanal', valorUnidad: 2000 };

        act(() => {
            result.current.addToCart(producto, 1);
        });
        act(() => {
            result.current.addToCart(producto, 3);
        });

        expect(result.current.cart).toHaveLength(1);
        expect(result.current.cart[0].cantidadCompra).toBe(4);
        expect(result.current.cartItemCount).toBe(4);
        expect(result.current.cartTotal).toBe(8000);
    });

    it('actualiza la cantidad de un producto existente y rechaza cantidades menores a 1', () => {
        const { result } = renderHook(() => React.useContext(CartContext), { wrapper });
        const producto = { idAlimento: 5, nombre: 'Leche Entera', valorUnidad: 3500 };

        act(() => {
            result.current.addToCart(producto, 1);
        });

        act(() => {
            result.current.updateQuantity(5, 5);
        });
        expect(result.current.cart[0].cantidadCompra).toBe(5);

        // Intento de cantidad inválida (< 1) debe ignorarse
        act(() => {
            result.current.updateQuantity(5, 0);
        });
        expect(result.current.cart[0].cantidadCompra).toBe(5);
    });

    it('elimina un producto del carrito según su idAlimento', () => {
        const { result } = renderHook(() => React.useContext(CartContext), { wrapper });
        const p1 = { idAlimento: 1, nombre: 'Arroz', valorUnidad: 1800 };
        const p2 = { idAlimento: 2, nombre: 'Frijol', valorUnidad: 3200 };

        act(() => {
            result.current.addToCart(p1, 1);
            result.current.addToCart(p2, 2);
        });
        expect(result.current.cart).toHaveLength(2);

        act(() => {
            result.current.removeFromCart(1);
        });

        expect(result.current.cart).toHaveLength(1);
        expect(result.current.cart[0].idAlimento).toBe(2);
    });

    it('vacía el carrito completamente con clearCart', () => {
        const { result } = renderHook(() => React.useContext(CartContext), { wrapper });
        const p1 = { idAlimento: 1, nombre: 'Arroz', valorUnidad: 1800 };

        act(() => {
            result.current.addToCart(p1, 2);
        });
        expect(result.current.cart).toHaveLength(1);

        act(() => {
            result.current.clearCart();
        });

        expect(result.current.cart).toHaveLength(0);
        expect(result.current.cartTotal).toBe(0);
    });

    it('persiste los cambios en localStorage al modificar el carrito', () => {
        const { result } = renderHook(() => React.useContext(CartContext), { wrapper });
        const p1 = { idAlimento: 99, nombre: 'Yogurt', valorUnidad: 2500 };

        act(() => {
            result.current.addToCart(p1, 1);
        });

        const stored = JSON.parse(localStorage.getItem('alimop_cart'));
        expect(stored).toHaveLength(1);
        expect(stored[0].nombre).toBe('Yogurt');
    });
});
