import { useContext, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import '../styles/ProviderPanel.css';

export default function Notificaciones() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const [notificaciones] = useState([]);

    if (!user) {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            {user.tipo === 'Proveedor' ? (
                <NavbarProveedor user={user} />
            ) : (
                <NavbarCliente user={user} />
            )}

            <div className="provider-header">
                <div className="container">
                    <h1>Mis Notificaciones</h1>
                    <p>Mantente informado sobre tu actividad</p>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    {notificaciones.length === 0 ? (
                        <div className="empty-state" style={{marginTop: '4rem'}}>
                            <div className="empty-state-icon">🔔</div>
                            <div className="empty-state-title">Sin notificaciones</div>
                            <div className="empty-state-text">No tienes notificaciones nuevas</div>
                        </div>
                    ) : (
                        <div style={{display: 'grid', gap: '1rem', maxWidth: '600px'}}>
                            {notificaciones.map((notif, idx) => (
                                <div key={idx} className="card" style={{borderLeft: '4px solid #4162BE'}}>
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start">
                                            <h5 className="card-title">{notif.titulo}</h5>
                                            <small className="text-muted">{notif.fecha}</small>
                                        </div>
                                        <p className="card-text">{notif.mensaje}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div style={{marginTop: '2rem'}}>
                        <Link to={`/panelControl/${id}`} className="btn btn-outline-secondary">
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
