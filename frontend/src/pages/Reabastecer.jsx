import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import '../styles/ProviderPanel.css';

export default function Reabastecer() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [actualizaciones, setActualizaciones] = useState({});

    useEffect(() => {
        const fetchProductos = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:8080/api/alimentos/proveedor/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) throw new Error('Error fetching productos');
                const data = await response.json();
                setProductos(data.alimentos || []);
            } catch (err) {
                console.error('Error:', err);
            } finally {
                setCargando(false);
            }
        };

        if (id) fetchProductos();
    }, [id]);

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
            const token = localStorage.getItem('token');
            await fetch(`http://localhost:8080/api/alimentos/${idAlimento}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ cantidad })
            });

            alert('Stock actualizado');
            setActualizaciones(prev => ({...prev, [idAlimento]: ''}));
        } catch (err) {
            alert('Error al actualizar');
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
