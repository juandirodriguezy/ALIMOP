import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Spinner, Card } from 'react-bootstrap';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import '../styles/ProviderPanel.css';

export default function MisResenas() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const [stats, setStats] = useState({
        promedio: 0,
        total: 0,
        distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        resenas: []
    });
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const fetchResenas = async () => {
            if (!id) return;
            try {
                setCargando(true);
                const res = await api.get(`/api/resenas/proveedor/${id}`);
                setStats({
                    promedio: res.data.promedio || 0,
                    total: res.data.total || 0,
                    distribucion: res.data.distribucion || {},
                    resenas: res.data.resenas || []
                });
            } catch (error) {
                console.error('Error al cargar reseñas:', error);
            } finally {
                setCargando(false);
            }
        };

        fetchResenas();
    }, [id]);

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            <div className="provider-header">
                <div className="container">
                    <h1>Mis Reseñas y Calificaciones</h1>
                    <p>Lee lo que opinan tus clientes sobre tus alimentos y servicio</p>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    <div className="stats-grid" style={{marginBottom: '3rem'}}>
                        <div className="stat-card">
                            <div className="stat-icon">⭐</div>
                            <div className="stat-label">Calificación Promedio</div>
                            <div className="stat-value">{stats.promedio > 0 ? stats.promedio : 'S/C'} ⭐</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">💬</div>
                            <div className="stat-label">Total de Reseñas</div>
                            <div className="stat-value">{stats.total}</div>
                        </div>
                    </div>

                    {cargando ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted">Cargando opiniones...</p>
                        </div>
                    ) : stats.resenas.length === 0 ? (
                        <div className="empty-state" style={{marginTop: '4rem'}}>
                            <div className="empty-state-icon">⭐</div>
                            <div className="empty-state-title">Aún no tienes reseñas</div>
                            <div className="empty-state-text">Las opiniones de tus clientes aparecerán aquí cuando califiquen sus pedidos.</div>
                        </div>
                    ) : (
                        <div style={{display: 'grid', gap: '1.5rem'}}>
                            {stats.resenas.map((resena) => (
                                <Card key={resena.idResena} className="border-0 shadow-sm rounded-4" style={{borderLeft: '5px solid #3b5bdb'}}>
                                    <Card.Body className="p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <div>
                                                <h5 className="fw-bold mb-1" style={{ color: '#2c3e50' }}>{resena.cliente}</h5>
                                                <div style={{color: '#f59f00', fontSize: '1.1rem'}}>
                                                    {'★'.repeat(resena.calificacion)}
                                                    <span style={{ color: '#dee2e6' }}>
                                                        {'★'.repeat(5 - resena.calificacion)}
                                                    </span>
                                                    <span className="ms-2 small text-muted">({resena.calificacion} / 5)</span>
                                                </div>
                                            </div>
                                            <small className="text-muted">
                                                {resena.fecha ? new Date(resena.fecha).toLocaleDateString() : ''}
                                            </small>
                                        </div>
                                        {resena.comentario ? (
                                            <p className="card-text text-secondary mb-0 mt-2">{resena.comentario}</p>
                                        ) : (
                                            <p className="card-text text-muted fst-italic mb-0 mt-2 small">Sin comentario escrito.</p>
                                        )}
                                    </Card.Body>
                                </Card>
                            ))}
                        </div>
                    )}

                    <div style={{marginTop: '2rem'}}>
                        <Link to={`/panel-control/${id}`} className="btn btn-outline-secondary rounded-pill px-4">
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
