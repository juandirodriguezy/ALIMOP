import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import '../styles/ProviderPanel.css';

export default function MisProductos() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProductos = async () => {
            try {
                // Endpoint correcto: /api/proveedor/:id
                const response = await api.get(`/api/proveedor/${id}`);
                setProductos(response.data.alimentos || []);
                setError(null);
            } catch (err) {
                console.error('Error fetching productos:', err);
                setError('Error al cargar los productos');
            } finally {
                setCargando(false);
            }
        };

        if (id) {
            fetchProductos();
        }
    }, [id]);

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            <div className="provider-header">
                <div className="container">
                    <h1>Mis Productos Activos</h1>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    <div style={{marginBottom: '2rem'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
                            <h2 className="section-title">Productos Activos</h2>
                            <Link to={`/agregarProducto/${id}`} className="btn btn-primary">
                                ➕ Agregar Producto
                            </Link>
                        </div>

                        {cargando ? (
                            <div className="text-center" style={{padding: '2rem'}}>
                                <p>Cargando productos...</p>
                            </div>
                        ) : productos.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">📦</div>
                                <div className="empty-state-title">No hay productos</div>
                                <div className="empty-state-text">Aún no has agregado ningún producto</div>
                                <Link to={`/agregarProducto/${id}`} className="btn btn-primary">
                                    Crear tu primer producto
                                </Link>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Producto</th>
                                            <th>Precio</th>
                                            <th>Stock Disponible</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productos.map((producto) => (
                                            <tr key={producto.idAlimento}>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        {producto.imagenUrl ? (
                                                            <img src={producto.imagenUrl} alt={producto.nombre} style={{width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', marginRight: '10px'}} />
                                                        ) : (
                                                            <div style={{width: '40px', height: '40px', backgroundColor: '#e9ecef', borderRadius: '4px', marginRight: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>🍽️</div>
                                                        )}
                                                        <strong>{producto.nombre}</strong>
                                                    </div>
                                                </td>
                                                <td>${producto.valorUnidad}</td>
                                                <td>
                                                    <span className={`badge-stock ${
                                                        producto.cantidad > 10 ? 'active' : 
                                                        producto.cantidad > 0 ? 'low' : 'empty'
                                                    }`}>
                                                        {producto.cantidad} unidades
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="action-links">
                                                        <a href="#" className="edit">Editar</a>
                                                        <a href="#" className="delete">Eliminar</a>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div style={{marginTop: '2rem'}}>
                        <Link to={`/inicioProveedor/${id}`} className="btn btn-outline-secondary">
                            ← Volver al Panel
                        </Link>
                    </div>
                </div>
            </main>

            <footer className="bg-light py-4 mt-5">
                <div className="container text-center text-muted">
                    <p>&copy; 2026 ALIMOP</p>
                </div>
            </footer>
        </div>
    );
}
