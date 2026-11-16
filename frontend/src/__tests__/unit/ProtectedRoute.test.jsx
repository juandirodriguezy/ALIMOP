import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { AuthContext } from '../../context/AuthContext';
import { ProtectedRoute } from '../../App';

const renderWithAuth = (authValues, requiredRole = null) => {
    return render(
        <AuthContext.Provider value={authValues}>
            <MemoryRouter initialEntries={['/privado']}>
                <Routes>
                    <Route
                        path="/privado"
                        element={
                            <ProtectedRoute requiredRole={requiredRole}>
                                <h1>Contenido Seguro</h1>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/login" element={<h1>Página Login</h1>} />
                    <Route path="/inicio" element={<h1>Página Inicio</h1>} />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );
};

describe('Pruebas Unitarias - ProtectedRoute', () => {
    it('muestra "Cargando..." cuando el estado de autenticación está en loading', () => {
        renderWithAuth({ isLoggedIn: false, user: null, loading: true });
        expect(screen.getByText('Cargando...')).toBeInTheDocument();
        expect(screen.queryByText('Contenido Seguro')).not.toBeInTheDocument();
    });

    it('redirige a /login cuando el usuario no ha iniciado sesión', () => {
        renderWithAuth({ isLoggedIn: false, user: null, loading: false });
        expect(screen.getByText('Página Login')).toBeInTheDocument();
        expect(screen.queryByText('Contenido Seguro')).not.toBeInTheDocument();
    });

    it('redirige a /inicio si el rol del usuario no coincide con el requiredRole', () => {
        // Un Cliente intentando acceder a una ruta de Proveedor
        renderWithAuth(
            { isLoggedIn: true, user: { id: 1, tipo: 'Cliente' }, loading: false },
            'Proveedor'
        );
        expect(screen.getByText('Página Inicio')).toBeInTheDocument();
        expect(screen.queryByText('Contenido Seguro')).not.toBeInTheDocument();
    });

    it('renderiza el contenido protegido cuando el usuario cumple con el requiredRole', () => {
        renderWithAuth(
            { isLoggedIn: true, user: { id: 4, tipo: 'Proveedor' }, loading: false },
            'Proveedor'
        );
        expect(screen.getByText('Contenido Seguro')).toBeInTheDocument();
    });

    it('renderiza el contenido protegido cuando la ruta no exige un rol específico pero el usuario está logueado', () => {
        renderWithAuth(
            { isLoggedIn: true, user: { id: 2, tipo: 'Cliente' }, loading: false }
        );
        expect(screen.getByText('Contenido Seguro')).toBeInTheDocument();
    });
});
