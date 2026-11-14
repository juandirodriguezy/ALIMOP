import { createContext, useEffect, useState } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Verificar token al cargar la app
        const token = localStorage.getItem('token');
        if (token) {
            verifyToken(token);
        } else {
            setLoading(false);
        }
    }, []);

    const verifyToken = async (token) => {
        try {
            const response = await api.get('/api/auth/verify', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(response.data.user);
            setIsLoggedIn(true);
            setError(null);
        } catch (err) {
            localStorage.removeItem('token');
            setIsLoggedIn(false);
            setError(err.response?.data?.message || 'Error verificando token');
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            setLoading(true);
            const response = await api.post('/api/auth/login', { email, password });
            const { token, user } = response.data;
            
            localStorage.setItem('token', token);
            api.defaults.headers.Authorization = `Bearer ${token}`;
            
            setUser(user);
            setIsLoggedIn(true);
            setError(null);
            return true;
        } catch (err) {
            setError(err.response?.data?.message || 'Error al iniciar sesión');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const registro = async (datos, tipo) => {
        try {
            setLoading(true);
            const endpoint = tipo === 'cliente' ? '/api/auth/registroCliente' : '/api/auth/registroProveedor';
            const response = await api.post(endpoint, datos);
            setError(null);
            return { success: true, data: response.data };
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error al registrarse';
            setError(errorMsg);
            return { success: false, error: errorMsg };
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        delete api.defaults.headers.Authorization;
        setUser(null);
        setIsLoggedIn(false);
        setError(null);
    };

    const updatePerfil = async (datos) => {
        try {
            setLoading(true);
            const endpoint = user.tipo === 'Cliente' 
                ? `/api/usuarios/clientes/${user.id}/actualizar` 
                : `/api/usuarios/proveedores/${user.id}/actualizar`;
            
            const response = await api.post(endpoint, datos);
            setUser(response.data.user);
            setError(null);
            return { success: true };
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error al actualizar perfil';
            setError(errorMsg);
            return { success: false, error: errorMsg };
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            isLoggedIn, 
            loading, 
            error,
            login, 
            registro,
            logout,
            updatePerfil 
        }}>
            {children}
        </AuthContext.Provider>
    );
}
