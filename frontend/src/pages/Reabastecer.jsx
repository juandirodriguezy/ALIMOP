import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import '../styles/ProviderPanel.css';

export default function Reabastecer() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const { showToast } = useToast();
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [actualizaciones, setActualizaciones] = useState({});

    useEffect(() => {
        const fetchProductos = async () => {
            try {
                const response = await api.get(`/api/alimentos/proveedor/${id}`);
                setProductos(response.data.alimentos || []);
            } catch (err) {
                console.error('Error:', err);
                showToast('Error al cargar productos', 'danger');
            } finally {
                setCargando(false);
            }
        };

        if (id) fetchProductos();
    }, [id, showToast]);

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    const handleCantidadChange = (idAlimento, valor) => {
        setActualizaciones(prev => ({
            ...prev,
            [idAlimento]: valor
        }));
    };

    const handleActualizar = async (idAlimento) => {
        const cantidad = actualizaciones[idAlimento];
        if (!cantidad) return;

        try {
            await api.patch(`/api/alimentos/${idAlimento}`, { cantidad });

            showToast('¡Stock actualizado correctamente!', 'success');
            setProductos(prev => prev.map(p => p.idAlimento === idAlimento ? { ...p, cantidad: parseInt(cantidad) } : p));
            setActualizaciones(prev => ({...prev, [idAlimento]: ''}));
        } catch (err) {
            const msg = err.response?.data?.message || 'Error al actualizar el stock';
            showToast(msg, 'danger');
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            <div className="provider-header">
                <div className="container">
                    <h1>Reabastecer Stock</h1>
                    <p>Actualiza la cantidad disponible de tus productos</p>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    {cargando ? (
                        <div className="text-center py-5">Cargando productos...</div>
                    ) : productos.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📦</div>
                            <div className="empty-state-title">No hay productos</div>
                            <div className="empty-state-text">Crea productos antes de poder reabastecer</div>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Producto</th>
                                        <th>Stock Actual</th>
                                        <th>Nueva Cantidad</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productos.map((p) => (
                                        <tr key={p.idAlimento}>
                                            <td><strong>{p.nombre}</strong></td>
                                            <td>
                                                <span className={`badge-stock ${
                                                    p.cantidad > 10 ? 'active' : 
                                                    p.cantidad > 0 ? 'low' : 'empty'
                                                }`}>
                                                    {p.cantidad} unidades
                                                </span>
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    style={{maxWidth: '150px'}}
                                                    value={actualizaciones[p.idAlimento] || ''}
                                                    onChange={(e) => handleCantidadChange(p.idAlimento, e.target.value)}
                                                    placeholder="0"
                                                />
                                            </td>
                                            <td>
                                                <button
                                                    className="btn btn-sm btn-primary"
                                                    onClick={() => handleActualizar(p.idAlimento)}
                                                    disabled={!actualizaciones[p.idAlimento]}
                                                >
                                                    Actualizar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div style={{marginTop: '2rem'}}>
                        <Link to={`/panel-control/${id}`} className="btn btn-outline-secondary">
                            ← Volver al Panel de Control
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
