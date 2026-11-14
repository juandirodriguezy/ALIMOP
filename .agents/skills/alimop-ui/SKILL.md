---
name: alimop-ui
description: >-
  Generador experto de componentes y pantallas de React para el Proyecto ALIMOP.
  Asegura que las nuevas UI cumplan con los estilos, enrutamiento y autenticación del proyecto.
---

# Skill: Generador de UI ALIMOP (alimop-ui)

Usa esta habilidad cada vez que el usuario te pida crear una nueva vista (Page) o un Componente en React para el frontend de ALIMOP.

## Plantilla Estándar para Páginas Protegidas

Al crear una página que requiere sesión, usa esta estructura base:

```jsx
import { useContext, useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Spinner } from 'react-bootstrap';
// Agregar estilos o importaciones necesarias

export default function NuevaPagina() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const navigate = useNavigate();
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const isProveedor = user?.tipo === 'Proveedor';

    useEffect(() => {
        // Lógica de fetch aquí
        setCargando(false);
    }, []);

    if (!user) {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            {isProveedor ? <NavbarProveedor user={user} /> : <NavbarCliente user={user} />}

            <div className="provider-header" style={{ background: isProveedor ? '#2c3e50' : '#3b5bdb' }}>
                <div className="container">
                    <h1 className="text-white">Título de la Página</h1>
                    <p className="text-white-50">Subtítulo o descripción breve</p>
                </div>
            </div>

            <main className="flex-grow-1 py-5">
                <div className="container">
                    {cargando ? (
                        <div className="text-center mt-5"><Spinner animation="border" variant="primary" /></div>
                    ) : error ? (
                        <div className="alert alert-danger">{error}</div>
                    ) : (
                        <div className="bg-white rounded-4 shadow-sm p-4">
                            {/* CONTENIDO PRINCIPAL AQUÍ */}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
```

## Guía de Estilos UI
1. **Contenedores de Contenido:** Usa siempre `<div className="bg-white rounded-4 shadow-sm p-4">` para presentar tablas, formularios o tarjetas.
2. **Botones:** Usa las clases de Bootstrap. `btn-primary` para acciones principales de Clientes, y `btn-dark` o secundarios para Proveedores.
3. **Empty States (Estados Vacíos):** Si una tabla o lista está vacía, renderiza un estado vacío amigable, similar a:
   ```jsx
   <div className="empty-state bg-white p-5 rounded-4 shadow-sm text-center">
       <div className="empty-state-icon display-1 mb-3">📂</div>
       <h3 className="empty-state-title">No hay datos</h3>
       <p className="empty-state-text text-muted">Explicación para el usuario.</p>
   </div>
   ```

## Acciones de la Habilidad
1. Crea el archivo `.jsx` en `frontend/src/pages/` o `frontend/src/components/`.
2. Modifica `frontend/src/App.jsx` para inyectar la ruta correspondiente usando `<ProtectedRoute>`.
