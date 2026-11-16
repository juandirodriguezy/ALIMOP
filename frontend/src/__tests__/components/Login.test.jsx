import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Login from '../../components/Auth/Login';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

const renderLogin = (authOverrides = {}) => {
    const defaultAuth = {
        login: vi.fn().mockResolvedValue(true),
        loading: false,
        error: null,
        ...authOverrides
    };

    return {
        ...render(
            <AuthContext.Provider value={defaultAuth}>
                <CartContext.Provider value={{ cartItemCount: 0 }}>
                    <BrowserRouter>
                        <Login />
                    </BrowserRouter>
                </CartContext.Provider>
            </AuthContext.Provider>
        ),
        mockLogin: defaultAuth.login
    };
};

describe('Pruebas de Componentes - Login', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
    });

    it('renderiza correctamente el título, inputs y enlaces de registro', () => {
        renderLogin();

        expect(screen.getByRole('heading', { name: /inicia sesión/i })).toBeInTheDocument();
        expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^iniciar sesión$/i })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /cliente/i })).toHaveAttribute('href', '/registroCliente');
        expect(screen.getByRole('link', { name: /proveedor/i })).toHaveAttribute('href', '/registroProveedor');
    });

    it('permite escribir en los campos de email y contraseña', async () => {
        const user = userEvent.setup();
        renderLogin();

        const inputEmail = screen.getByLabelText(/correo electrónico/i);
        const inputPassword = screen.getByLabelText(/contraseña/i);

        await user.type(inputEmail, 'proveedor@alimop.com');
        await user.type(inputPassword, 'Secreta123');

        expect(inputEmail).toHaveValue('proveedor@alimop.com');
        expect(inputPassword).toHaveValue('Secreta123');
    });

    it('muestra una alerta de error cuando las credenciales son incorrectas', async () => {
        const user = userEvent.setup();
        const mockFailedLogin = vi.fn().mockResolvedValue(false);
        renderLogin({ login: mockFailedLogin });

        const inputEmail = screen.getByLabelText(/correo electrónico/i);
        const inputPassword = screen.getByLabelText(/contraseña/i);
        const btnSubmit = screen.getByRole('button', { name: /^iniciar sesión$/i });

        await user.type(inputEmail, 'invalido@alimop.com');
        await user.type(inputPassword, 'erronea');
        await user.click(btnSubmit);

        expect(mockFailedLogin).toHaveBeenCalledWith('invalido@alimop.com', 'erronea');
        await waitFor(() => {
            expect(screen.getByText('Correo o contraseña incorrectos')).toBeInTheDocument();
        });
    });

    it('muestra el botón en estado de carga mientras loading es true', () => {
        renderLogin({ loading: true });
        const btnLoading = screen.getByRole('button', { name: /cargando\.\.\./i });
        expect(btnLoading).toBeInTheDocument();
        expect(btnLoading).toBeDisabled();
    });
});
