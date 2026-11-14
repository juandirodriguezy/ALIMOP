import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import NavbarPublico from '../components/Navbar/NavbarPublico';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function Restaurantes() {
    const { isLoggedIn, user, loading } = useContext(AuthContext);
    const navigate = useNavigate();
    const [proveedores, setProveedores] = useState([]);
    const [filtro, setFiltro] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        cargarProveedores();
    }, []);

    const cargarProveedores = async () => {
        try {
            setCargando(true);
            // Obtener lista de todos los proveedores
            const response = await api.get('/api/usuarios/proveedores');
            setProveedores(response.data || []);
            setError(null);
        } catch (err) {
            console.error('Error cargando proveedores:', err);
            setError('No se pudieron cargar los proveedores');
            setProveedores([]);
        } finally {
            setCargando(false);
        }
    };

    const proveedoresFiltrados = proveedores.filter(p => 
        p.nombreEstablecimiento?.toLowerCase().includes(filtro.toLowerCase()) ||
        p.nombreUsuario?.toLowerCase().includes(filtro.toLowerCase())
    );

    if (loading) {
        return <div className="d-flex justify-content-center align-items-center min-vh-100">Cargando...</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100">
            {/* Mostrar navbar según tipo de usuario */}
            {isLoggedIn && user?.tipo === 'Proveedor' ? (
                <NavbarProveedor user={user} />
            ) : isLoggedIn && user?.tipo === 'Cliente' ? (
                <NavbarCliente user={user} />
            ) : (
                <NavbarPublico />
            )}

            <div className="bg-primary text-white py-2 text-center">
                <h2 className="h5 mb-0">¡Ayúdanos a reducir la pérdida de alimentos!</h2>
            </div>

            <main className="flex-grow-1">
                <section className="container my-5">
                    <h1 className="text-center mb-4">Restaurantes y Proveedores</h1>

                    {/* Buscador */}
                    <div className="row mb-4">
                        <div className="col-md-6 mx-auto">
                            <input
                                type="search"
                                className="form-control form-control-lg"
                                placeholder="Buscar por nombre..."
                                value={filtro}
                                onChange={(e) => setFiltro(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Mensajes */}
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    {cargando ? (
                        <div className="text-center">
                            <div className="spinner-border" role="status">
                                <span className="visually-hidden">Cargando...</span>
                            </div>
                        </div>
                    ) : proveedoresFiltrados.length === 0 ? (
                        <div className="alert alert-info text-center">
                            No hay proveedores disponibles
                        </div>
                    ) : (
                        <div className="row g-4">
                            {proveedoresFiltrados.map((proveedor) => (
                                <div key={proveedor.idProveedor} className="col-md-6 col-lg-4">
                                    <div className="card h-100 shadow-sm">
                                        <div className="card-body">
                                            <h5 className="card-title">
                                                {proveedor.nombreEstablecimiento}
                                            </h5>
                                            <p className="card-text text-muted">
                                                {proveedor.nombreUsuario}
                                            </p>
                                            <p className="card-text">
                                                <small>
                                                    📍 {proveedor.direccionEstablecimiento || 'Dirección no disponible'}
                                                </small>
                                            </p>
                                            <p className="card-text">
                                                <small>
                                                    📞 {proveedor.telefonoEstablecimiento || 'Teléfono no disponible'}
                                                </small>
                                            </p>
                                            <button
                                                className="btn btn-primary w-100"
                                                onClick={() => navigate(`/detalleProveedor/${proveedor.idProveedor}`)}
                                            >
                                                Ver Productos
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <footer className="bg-light py-4 mt-5">
                <div className="container text-center text-muted">
                    <p>&copy; 2026 ALIMOP - Reduce Pérdida de Alimentos</p>
                </div>
            </footer>
        </div>
    );
}
