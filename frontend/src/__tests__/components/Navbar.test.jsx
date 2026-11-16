import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import NavbarPublico from '../../components/Navbar/NavbarPublico';
import NavbarCliente from '../../components/Navbar/NavbarCliente';
import NavbarProveedor from '../../components/Navbar/NavbarProveedor';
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

describe('Pruebas de Componentes - Navbars', () => {
    describe('NavbarPublico', () => {
        it('renderiza enlaces públicos esenciales y botón "Iniciar Sesión"', () => {
            render(
                <CartContext.Provider value={{ cartItemCount: 0 }}>
                    <BrowserRouter>
                        <NavbarPublico />
                    </BrowserRouter>
                </CartContext.Provider>
            );

            expect(screen.getByText('ALIMOP')).toBeInTheDocument();
            expect(screen.getByRole('link', { name: /inicio/i })).toHaveAttribute('href', '/');
            expect(screen.getByRole('link', { name: /restaurantes/i })).toHaveAttribute('href', '/restaurantes');
            expect(screen.getByRole('link', { name: /iniciar sesión/i })).toHaveAttribute('href', '/login');
            expect(screen.getByRole('link', { name: /carrito/i })).toHaveAttribute('href', '/carrito');
        });

        it('muestra el contador badge en el carrito cuando hay productos', () => {
            render(
                <CartContext.Provider value={{ cartItemCount: 3 }}>
                    <BrowserRouter>
                        <NavbarPublico />
                    </BrowserRouter>
                </CartContext.Provider>
            );

            expect(screen.getByText('3')).toBeInTheDocument();
        });
    });

    describe('NavbarCliente', () => {
        const mockUserCliente = {
            id: 2,
            nombreUsuario: 'Juan Perez',
            tipo: 'Cliente'
        };

        it('renderiza opciones exclusivas de cliente y nombre de usuario', () => {
            render(
                <AuthContext.Provider value={{ logout: vi.fn() }}>
                    <CartContext.Provider value={{ cartItemCount: 2 }}>
                        <BrowserRouter>
                            <NavbarCliente user={mockUserCliente} />
                        </BrowserRouter>
                    </CartContext.Provider>
                </AuthContext.Provider>
            );

            expect(screen.getByText(/Usuario:\s*Juan Perez/i)).toBeInTheDocument();
            expect(screen.getByRole('link', { name: /mis órdenes/i })).toHaveAttribute('href', '/misOrdenes/2');
            expect(screen.getByRole('link', { name: /restaurantes/i })).toHaveAttribute('href', '/restaurantes');
        });

        it('ejecuta logout y redirige a /login al cerrar sesión', () => {
            const mockLogout = vi.fn();
            render(
                <AuthContext.Provider value={{ logout: mockLogout }}>
                    <CartContext.Provider value={{ cartItemCount: 0 }}>
                        <BrowserRouter>
                            <NavbarCliente user={mockUserCliente} />
                        </BrowserRouter>
                    </CartContext.Provider>
                </AuthContext.Provider>
            );

            // Abrir el dropdown del usuario
            const dropdownToggle = screen.getByText(/Usuario:\s*Juan Perez/i);
            fireEvent.click(dropdownToggle);

            const btnCerrarSesion = screen.getByText('Cerrar Sesión');
            fireEvent.click(btnCerrarSesion);

            expect(mockLogout).toHaveBeenCalledTimes(1);
            expect(mockNavigate).toHaveBeenCalledWith('/login');
        });
    });

    describe('NavbarProveedor', () => {
        const mockUserProveedor = {
            id: 4,
            nombreUsuario: 'Panadería La Espiga',
            tipo: 'Proveedor'
        };

        it('renderiza "Panel de Control" enlazando a /panel-control/:id y opciones de proveedor', () => {
            render(
                <AuthContext.Provider value={{ logout: vi.fn() }}>
                    <BrowserRouter>
                        <NavbarProveedor user={mockUserProveedor} />
                    </BrowserRouter>
                </AuthContext.Provider>
            );

            expect(screen.getByText('ALIMOP - Proveedor')).toBeInTheDocument();
            const linkPanel = screen.getByRole('link', { name: /panel de control/i });
            expect(linkPanel).toBeInTheDocument();
            expect(linkPanel).toHaveAttribute('href', '/panel-control/4');
            expect(screen.getByRole('link', { name: /notificaciones/i })).toHaveAttribute('href', '/notificaciones/4');
            expect(screen.getByRole('link', { name: /mensajes/i })).toHaveAttribute('href', '/mensajes/4');
        });

        it('ejecuta logout y redirige a /login al cerrar sesión', () => {
            const mockLogout = vi.fn();
            render(
                <AuthContext.Provider value={{ logout: mockLogout }}>
                    <BrowserRouter>
                        <NavbarProveedor user={mockUserProveedor} />
                    </BrowserRouter>
                </AuthContext.Provider>
            );

            // Abrir el dropdown del usuario
            const dropdownToggle = screen.getByText(/Usuario:\s*Panadería La Espiga/i);
            fireEvent.click(dropdownToggle);

            const btnCerrarSesion = screen.getByText('Cerrar Sesión');
            fireEvent.click(btnCerrarSesion);

            expect(mockLogout).toHaveBeenCalledTimes(1);
            expect(mockNavigate).toHaveBeenCalledWith('/login');
        });
    });
});
