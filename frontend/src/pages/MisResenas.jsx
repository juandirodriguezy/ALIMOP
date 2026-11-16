import { useContext, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import '../styles/ProviderPanel.css';

export default function MisResenas() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const [resenas] = useState([]);

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    const calificacionPromedio = 2;
    const totalResenas = 0;

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            <div className="provider-header">
                <div className="container">
                    <h1>Mis Reseñas y Calificaciones</h1>
                    <p>Lee lo que dicen tus clientes</p>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    <div className="stats-grid" style={{marginBottom: '3rem'}}>
                        <div className="stat-card">
                            <div className="stat-icon">⭐</div>
                            <div className="stat-label">Calificación Promedio</div>
                            <div className="stat-value">{calificacionPromedio}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">💬</div>
                            <div className="stat-label">Total de Reseñas</div>
                            <div className="stat-value">{totalResenas}</div>
                        </div>
                    </div>

                    {resenas.length === 0 ? (
                        <div className="empty-state" style={{marginTop: '4rem'}}>
                            <div className="empty-state-icon">⭐</div>
                            <div className="empty-state-title">Sin reseñas</div>
                            <div className="empty-state-text">Las reseñas de tus clientes aparecerán aquí</div>
                        </div>
                    ) : (
                        <div style={{display: 'grid', gap: '1.5rem'}}>
                            {resenas.map((resena, idx) => (
                                <div key={idx} className="card" style={{borderLeft: '4px solid #4162BE'}}>
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start">
                                            <div>
                                                <h5 className="card-title">{resena.cliente}</h5>
                                                <div style={{color: '#f39c12', marginBottom: '0.5rem'}}>
                                                    {'⭐'.repeat(resena.calificacion)}
                                                </div>
                                            </div>
                                            <small className="text-muted">{resena.fecha}</small>
                                        </div>
                                        <p className="card-text">{resena.comentario}</p>
                                    </div>
                                </div>
                            ))}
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
