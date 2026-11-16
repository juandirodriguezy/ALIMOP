import { useContext, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import '../styles/ProviderPanel.css';

export default function MisIngresos() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const [ingresos] = useState([]);

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    const estadisticas = {
        totalEsteMes: 0,
        totalAnio: 0,
        numeroOrdenes: 0
    };

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            <div className="provider-header">
                <div className="container">
                    <h1>Mis Ingresos</h1>
                    <p>Revisa tus ganancias y transacciones</p>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    <div className="stats-grid" style={{marginBottom: '3rem'}}>
                        <div className="stat-card">
                            <div className="stat-icon">💵</div>
                            <div className="stat-label">Total Este Mes</div>
                            <div className="stat-value">${estadisticas.totalEsteMes}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">📈</div>
                            <div className="stat-label">Total Año</div>
                            <div className="stat-value">${estadisticas.totalAnio}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">📦</div>
                            <div className="stat-label">Ordenes</div>
                            <div className="stat-value">{estadisticas.numeroOrdenes}</div>
                        </div>
                    </div>

                    {ingresos.length === 0 ? (
                        <div className="empty-state" style={{marginTop: '4rem'}}>
                            <div className="empty-state-icon">💰</div>
                            <div className="empty-state-title">Sin ingresos</div>
                            <div className="empty-state-text">Tus ingresos aparecerán aquí</div>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Concepto</th>
                                        <th>Cantidad</th>
                                        <th>Monto</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Ingresos aquí */}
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
