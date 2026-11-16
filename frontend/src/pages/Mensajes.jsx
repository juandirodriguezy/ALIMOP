import { useContext, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import '../styles/ProviderPanel.css';

export default function Mensajes() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const [conversaciones] = useState([]);
    const [mensajeSeleccionado, setMensajeSeleccionado] = useState(null);
    const [nuevoMensaje, setNuevoMensaje] = useState('');

    if (!user) {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    const handleEnviar = () => {
        if (nuevoMensaje.trim()) {
            // Aquí iría la lógica para enviar el mensaje
            setNuevoMensaje('');
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            {user.tipo === 'Proveedor' ? (
                <NavbarProveedor user={user} />
            ) : (
                <NavbarCliente user={user} />
            )}

            <div className="provider-header">
                <div className="container">
                    <h1>Mis Mensajes</h1>
                    <p>Comunícate con otros usuarios</p>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    <div className="row g-3" style={{minHeight: '500px'}}>
                        <div className="col-md-4">
                            <div className="card" style={{height: '100%'}}>
                                <div className="card-header bg-light">
                                    <h5 className="mb-0">Conversaciones</h5>
                                </div>
                                <div className="list-group list-group-flush" style={{maxHeight: '400px', overflowY: 'auto'}}>
                                    {conversaciones.length === 0 ? (
                                        <div className="list-group-item text-center text-muted py-5">
                                            <div style={{fontSize: '2rem', marginBottom: '0.5rem'}}>💬</div>
                                            <p>No hay conversaciones</p>
                                        </div>
                                    ) : (
                                        conversaciones.map((conv, idx) => (
                                            <button
                                                key={idx}
                                                className="list-group-item list-group-item-action"
                                                onClick={() => setMensajeSeleccionado(idx)}
                                                style={{
                                                    borderLeft: mensajeSeleccionado === idx ? '4px solid #4162BE' : 'none'
                                                }}
                                            >
                                                <h6 className="mb-1">{conv.nombre}</h6>
                                                <small className="text-muted">{conv.ultimoMensaje}</small>
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-md-8">
                            <div className="card" style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
                                {mensajeSeleccionado === null ? (
                                    <div className="card-body d-flex align-items-center justify-content-center flex-grow-1">
                                        <div className="text-center text-muted">
                                            <div style={{fontSize: '3rem', marginBottom: '1rem'}}>💭</div>
                                            <p>Selecciona una conversación para empezar</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="card-header bg-light">
                                            <h5 className="mb-0">Chat</h5>
                                        </div>
                                        <div className="card-body flex-grow-1" style={{overflowY: 'auto', display: 'flex', flexDirection: 'column'}}>
                                            {/* Mensajes aquí */}
                                            <div style={{flex: 1}}></div>
                                        </div>
                                        <div className="card-footer">
                                            <div className="input-group">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Escribe un mensaje..."
                                                    value={nuevoMensaje}
                                                    onChange={(e) => setNuevoMensaje(e.target.value)}
                                                    onKeyPress={(e) => e.key === 'Enter' && handleEnviar()}
                                                />
                                                <button
                                                    className="btn btn-primary"
                                                    onClick={handleEnviar}
                                                >
                                                    Enviar
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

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