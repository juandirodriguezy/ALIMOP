import { useContext, useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import '../styles/ProviderPanel.css';

export default function PanelControl() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();

    const [stats, setStats] = useState({
        productosActivos: 0,
        ingresosMes: 0,
        ordenesPendientes: 0,
        calificacion: 5 // Valor por defecto temporal
    });
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!user) return;

            try {
                // 1. Obtener cantidad de productos
                const resProductos = await api.get(`/api/proveedor/${user.id}`);
                const totalProductos = resProductos.data.alimentos?.length || (Array.isArray(resProductos.data) ? resProductos.data.length : 0);

                // 2. Obtener órdenes para calcular ingresos y órdenes pendientes
                const resOrdenes = await api.get(`/api/pedidos/proveedor/${user.id}`);
                const ordenes = resOrdenes.data.pedidos || [];
                
                let ingresos = 0;
                let pendientes = 0;

                const fechaActual = new Date();
                const mesActual = fechaActual.getMonth();
                const anioActual = fechaActual.getFullYear();

                ordenes.forEach(orden => {
                    // Contar órdenes no entregadas
                    if (orden.estado === 'Pendiente' || orden.estado === 'En proceso') {
                        pendientes++;
                    }

                    // Calcular ingresos del mes actual (facturas Entregadas)
                    if (orden.estado === 'Entregado') {
                        const fechaOrden = new Date(orden.fecha);
                        if (fechaOrden.getMonth() === mesActual && fechaOrden.getFullYear() === anioActual) {
                            ingresos += parseFloat(orden.valor_total) || 0;
                        }
                    }
                });

                // 3. Obtener calificación promedio real de reseñas
                let calificacionReal = 5;
                try {
                    const resResenas = await api.get(`/api/resenas/proveedor/${user.id}`);
                    if (resResenas.data?.promedio > 0) {
                        calificacionReal = resResenas.data.promedio;
                    }
                } catch {
                    // Mantener valor por defecto si falla o no tiene reseñas
                }

                setStats({
                    productosActivos: totalProductos,
                    ingresosMes: ingresos,
                    ordenesPendientes: pendientes,
                    calificacion: calificacionReal
                });
            } catch (error) {
                console.error("Error obteniendo estadísticas:", error);
            } finally {
                setCargando(false);
            }
        };

        fetchStats();
    }, [user]);

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            {/* Header */}
            <div className="provider-header">
                <div className="container">
                    <h1>Bienvenido, {user.nombreEstablecimiento || 'Proveedor'}</h1>
                    <p>Gestiona tus productos y ofertas desde aquí</p>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    {/* Estadísticas */}
                    {cargando ? (
                        <div className="text-center my-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Cargando...</span>
                            </div>
                        </div>
                    ) : (
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon">📦</div>
                                <div className="stat-label">Productos Activos</div>
                                <div className="stat-value">{stats.productosActivos}</div>
                                <Link to={`/misProductos/${id}`} style={{
                                    color: '#4162BE',
                                    textDecoration: 'none',
                                    fontSize: '0.9rem',
                                    fontWeight: '600',
                                    marginTop: '0.5rem',
                                    display: 'inline-block'
                                }}>
                                    Ver detalles →
                                </Link>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">💰</div>
                                <div className="stat-label">Ingresos Este Mes</div>
                                <div className="stat-value">${stats.ingresosMes.toFixed(2)}</div>
                                <Link to={`/misIngresos/${id}`} style={{
                                    color: '#4162BE',
                                    textDecoration: 'none',
                                    fontSize: '0.9rem',
                                    fontWeight: '600',
                                    marginTop: '0.5rem',
                                    display: 'inline-block'
                                }}>
                                    Ver detalles →
                                </Link>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">📋</div>
                                <div className="stat-label">Órdenes Pendientes</div>
                                <div className="stat-value">{stats.ordenesPendientes}</div>
                                <Link to={`/misOrdenes/${id}`} style={{
                                    color: '#4162BE',
                                    textDecoration: 'none',
                                    fontSize: '0.9rem',
                                    fontWeight: '600',
                                    marginTop: '0.5rem',
                                    display: 'inline-block'
                                }}>
                                    Ver órdenes →
                                </Link>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">⭐</div>
                                <div className="stat-label">Calificación</div>
                                <div className="stat-value">{stats.calificacion} ⭐</div>
                                <Link to={`/misResenas/${id}`} style={{
                                    color: '#4162BE',
                                    textDecoration: 'none',
                                    fontSize: '0.9rem',
                                    fontWeight: '600',
                                    marginTop: '0.5rem',
                                    display: 'inline-block'
                                }}>
                                    Ver reseñas →
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Acciones rápidas */}
                    <div style={{marginBottom: '3rem'}}>
                        <h2 className="section-title">Acciones Rápidas</h2>
                        <div className="action-buttons">
                            <Link to={`/agregarProducto/${id}`} className="action-btn primary">
                                ➕ Agregar Nuevo Producto
                            </Link>
                            <Link to={`/crearOferta/${id}`} className="action-btn">
                                🏷️ Crear Oferta
                            </Link>
                        </div>
                    </div>

                    {/* Menú adicional */}
                    <div>
                        <h2 className="section-title">Opciones Adicionales</h2>
                        <div className="action-buttons">
                            <Link to={`/misProductos/${id}`} className="action-btn">
                                📦 Mis Productos
                            </Link>
                            <Link to={`/reabastecer/${id}`} className="action-btn">
                                📉 Reabastecer Stock
                            </Link>
                            <Link to={`/misOrdenes/${id}`} className="action-btn">
                                🧾 Mis Órdenes
                            </Link>
                            <Link to={`/mensajes/${id}`} className="action-btn">
                                💬 Mensajes
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="bg-light py-4 mt-5">
                <div className="container text-center text-muted">
                    <p>&copy; 2026 ALIMOP - Panel de Proveedor</p>
                </div>
            </footer>
        </div>
    );
}
