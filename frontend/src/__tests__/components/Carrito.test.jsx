import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import Carrito from '../../pages/Carrito';
import { CartContext } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

const renderCarrito = (cartState = {}, authState = {}) => {
    const defaultCart = {
        cart: [],
        cartTotal: 0,
        cartItemCount: 0,
        updateQuantity: vi.fn(),
        removeFromCart: vi.fn(),
        clearCart: vi.fn(),
        ...cartState
    };

    const defaultAuth = {
        isLoggedIn: false,
        user: null,
        ...authState
    };

    return {
        ...render(
            <AuthContext.Provider value={defaultAuth}>
                <CartContext.Provider value={defaultCart}>
                    <BrowserRouter>
                        <Carrito />
                    </BrowserRouter>
                </CartContext.Provider>
            </AuthContext.Provider>
        ),
        mockCart: defaultCart
    };
};

describe('Pruebas de Componentes - Carrito', () => {
    it('muestra el estado vacío con botón para explorar alimentos cuando el carrito está vacío', () => {
        renderCarrito({ cart: [] });

        expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
        const btnExplorar = screen.getByText('Explorar Alimentos');
        expect(btnExplorar).toBeInTheDocument();
    });

    it('renderiza la tabla con los productos, precios y subtotal cuando hay ítems', () => {
        const mockItems = [
            {
                idAlimento: 101,
                nombre: 'Queso Campesino',
                valorUnidad: 8000,
                cantidadCompra: 2,
                tipoAlimento: 'Lacteo'
            }
        ];

        renderCarrito({
            cart: mockItems,
            cartTotal: 16000,
            cartItemCount: 2
        });

        expect(screen.getByText('Queso Campesino')).toBeInTheDocument();
        expect(screen.getByText('$8000.00')).toBeInTheDocument();
        expect(screen.getAllByText('$16000.00')).toHaveLength(3); // Subtotal ítem, Subtotal orden, Total orden
        expect(screen.getByDisplayValue('2')).toBeInTheDocument();
    });

    it('ejecuta updateQuantity al pulsar los botones "+" y "-"', () => {
        const mockItems = [
            {
                idAlimento: 101,
                nombre: 'Queso Campesino',
                valorUnidad: 8000,
                cantidadCompra: 2
            }
        ];

        const { mockCart } = renderCarrito({
            cart: mockItems,
            cartTotal: 16000
        });

        const btnIncrementar = screen.getByRole('button', { name: '+' });
        const btnDecrementar = screen.getByRole('button', { name: '-' });

        fireEvent.click(btnIncrementar);
        expect(mockCart.updateQuantity).toHaveBeenCalledWith(101, 3);

        fireEvent.click(btnDecrementar);
        expect(mockCart.updateQuantity).toHaveBeenCalledWith(101, 1);
    });

    it('ejecuta removeFromCart al hacer clic en el botón de eliminar', () => {
        const mockItems = [
            {
                idAlimento: 101,
                nombre: 'Queso Campesino',
                valorUnidad: 8000,
                cantidadCompra: 1
            }
        ];

        const { mockCart } = renderCarrito({ cart: mockItems });

        const btnEliminar = screen.getByRole('button', { name: '🗑️' });
        fireEvent.click(btnEliminar);

        expect(mockCart.removeFromCart).toHaveBeenCalledWith(101);
    });

    it('ejecuta clearCart al pulsar "Vaciar Carrito"', () => {
        const mockItems = [
            { idAlimento: 1, nombre: 'Pan', valorUnidad: 2000, cantidadCompra: 1 }
        ];

        const { mockCart } = renderCarrito({ cart: mockItems });

        const btnVaciar = screen.getByRole('button', { name: /vaciar carrito/i });
        fireEvent.click(btnVaciar);

        expect(mockCart.clearCart).toHaveBeenCalledTimes(1);
    });

    it('navega a /checkout al pulsar "Proceder al Pago"', () => {
        const mockItems = [
            { idAlimento: 1, nombre: 'Pan', valorUnidad: 2000, cantidadCompra: 1 }
        ];

        renderCarrito({ cart: mockItems });

        const btnPagar = screen.getByRole('button', { name: /proceder al pago/i });
        fireEvent.click(btnPagar);

        expect(mockNavigate).toHaveBeenCalledWith('/checkout');
    });
});
