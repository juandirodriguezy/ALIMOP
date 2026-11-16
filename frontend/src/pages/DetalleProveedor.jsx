import { useContext, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Button, Container, Row, Col, Badge, Spinner } from 'react-bootstrap';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import NavbarPublico from '../components/Navbar/NavbarPublico';
import ModalCalificar from '../components/Resenas/ModalCalificar';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

export default function DetalleProveedor() {
    const { id } = useParams();
    const { isLoggedIn, user, loading: authLoading } = useContext(AuthContext);
    const { addToCart } = useContext(CartContext);
    
    const [proveedor, setProveedor] = useState(null);
    const [alimentos, setAlimentos] = useState([]);
    const [resenasData, setResenasData] = useState({ promedio: 0, total: 0, resenas: [] });
    const [showModalCalificar, setShowModalCalificar] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const cargarResenas = async () => {
        try {
            const res = await api.get(`/api/resenas/proveedor/${id}`);
            setResenasData({
                promedio: res.data.promedio || 0,
                total: res.data.total || 0,
                resenas: res.data.resenas || []
            });
        } catch (e) {
            console.error('Error cargando reseñas del proveedor:', e);
        }
    };

    useEffect(() => {
        cargarDatos();
        cargarResenas();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const cargarDatos = async () => {
        try {
            setCargando(true);
            
            // 1. Obtener perfil del proveedor (ruta pública)
            const provRes = await api.get(`/api/usuarios/proveedores/${id}/publico`);
            setProveedor(provRes.data.proveedor);

            // 2. Obtener alimentos públicos del proveedor
            try {
                const alimRes = await api.get(`/api/alimentos/publico/proveedor/${id}`);
                setAlimentos(alimRes.data.alimentos || []);
            } catch (err) {
                const alimRes = await api.get(`/api/alimentos?idProveedor=${id}`);
                setAlimentos(alimRes.data || []);
            }
            
            setError(null);
        } catch (err) {
            console.error('Error cargando detalles del proveedor:', err);
            setError('No se pudo cargar la información del proveedor');
        } finally {
            setCargando(false);
        }
    };

    if (authLoading || cargando) {
        return <div className="d-flex justify-content-center align-items-center min-vh-100"><Spinner animation="border" /></div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100 bg-light">
            {!isLoggedIn ? (
                <NavbarPublico />
            ) : user?.tipo === 'Proveedor' ? (
                <NavbarProveedor user={user} />
            ) : (
                <NavbarCliente user={user} />
            )}

            <Container className="py-5 flex-grow-1">
                {error && <div className="alert alert-danger">{error}</div>}
                
                {proveedor && (
                    <div className="mb-5 bg-white p-4 rounded-4 shadow-sm text-center">
                        <h2 className="fw-bold mb-2 text-dark">{proveedor.nombreEstablecimiento}</h2>
                        <p className="text-muted mb-3">
                            📍 {proveedor.direccionEstablecimiento} | 📱 {proveedor.telefonoEstablecimiento}
                        </p>
                        
                        <div className="d-flex justify-content-center align-items-center gap-3 flex-wrap">
                            <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fs-6 fw-bold">
                                ⭐ {resenasData.promedio > 0 ? resenasData.promedio : 'Nuevo'} {resenasData.total > 0 && `(${resenasData.total} reseñas)`}
                            </span>

                            {isLoggedIn && user?.tipo === 'Cliente' ? (
                                <Button 
                                    variant="outline-primary" 
                                    size="sm" 
                                    className="rounded-pill px-3 fw-semibold"
                                    onClick={() => setShowModalCalificar(true)}
                                >
                                    ⭐ Dejar una Reseña
                                </Button>
                            ) : !isLoggedIn && (
                                <Link to="/login" className="small text-muted text-decoration-none">
                                    Inicia sesión como cliente para calificar este local
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                <h3 className="mb-4">Productos Disponibles</h3>

                {alimentos.length === 0 ? (
                    <div className="alert alert-info text-center">Este proveedor no tiene productos publicados actualmente.</div>
                ) : (
                    <Row className="g-4">
                        {alimentos.map((alimento) => (
                            <Col md={6} lg={4} key={alimento.idAlimento || alimento.id_alimento}>
                                <Card className="h-100 shadow-sm border-0 rounded-4 overflow-hidden">
                                    {alimento.imagenUrl ? (
                                        <div style={{ height: '150px', backgroundImage: `url(${alimento.imagenUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
                                    ) : (
                                        <div className="bg-primary text-white d-flex align-items-center justify-content-center" style={{ height: '150px' }}>
                                            <h1 className="display-1 opacity-50 mb-0">🍽️</h1>
                                        </div>
                                    )}
                                    <Card.Body className="d-flex flex-column p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <Card.Title className="fw-bold mb-0">{alimento.nombre}</Card.Title>
                                            <Badge bg="success" className="fs-6">${parseFloat(alimento.precio || alimento.valorUnidad || 0).toFixed(2)}</Badge>
                                        </div>
                                        <Card.Text className="text-muted small mb-3">
                                            {alimento.categoria || alimento.tipoAlimento || 'Sin categoría'}
                                        </Card.Text>
                                        
                                        <div className="mt-auto">
                                            <div className="d-flex justify-content-between mb-3 small">
                                                <span>Disponible: {alimento.cantidad} u.</span>
                                                <span className="text-danger">Vence: {new Date(alimento.fechaVencimiento || alimento.fecha_vencimiento).toLocaleDateString()}</span>
                                            </div>
                                            <Button 
                                                variant="primary" 
                                                className="w-100 rounded-pill"
                                                onClick={() => addToCart({
                                                    idAlimento: alimento.idAlimento || alimento.id_alimento,
                                                    nombre: alimento.nombre,
                                                    precio: alimento.precio || alimento.valorUnidad,
                                                    categoria: alimento.categoria || alimento.tipoAlimento
                                                })}
                                                disabled={alimento.cantidad <= 0}
                                            >
                                                {alimento.cantidad > 0 ? 'Agregar al Carrito 🛒' : 'Agotado'}
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}

                {/* Sección de Opiniones y Calificaciones de Clientes */}
                <div className="mt-5 pt-4 border-top">
                    <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                        <div>
                            <h3 className="fw-bold mb-1" style={{ color: '#2c3e50' }}>⭐ Opiniones de Clientes</h3>
                            <p className="text-muted mb-0 small">
                                {resenasData.total > 0
                                    ? `Calificación promedio de ${resenasData.promedio} basada en ${resenasData.total} reseña(s)`
                                    : 'Aún no hay opiniones publicadas para este establecimiento.'}
                            </p>
                        </div>
                        {isLoggedIn && user?.tipo === 'Cliente' && (
                            <Button
                                variant="primary"
                                className="rounded-pill px-4 fw-semibold shadow-sm"
                                onClick={() => setShowModalCalificar(true)}
                            >
                                Escribir una Reseña
                            </Button>
                        )}
                    </div>

                    {resenasData.resenas.length > 0 ? (
                        <Row className="g-3">
                            {resenasData.resenas.map((resena) => (
                                <Col md={6} key={resena.idResena}>
                                    <Card className="h-100 border-0 shadow-sm rounded-4">
                                        <Card.Body className="p-4">
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <div>
                                                    <h6 className="fw-bold mb-0 text-dark">{resena.cliente}</h6>
                                                    <div style={{ color: '#f59f00', fontSize: '0.95rem' }}>
                                                        {'★'.repeat(resena.calificacion)}
                                                        <span style={{ color: '#dee2e6' }}>
                                                            {'★'.repeat(5 - resena.calificacion)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <small className="text-muted">
                                                    {resena.fecha ? new Date(resena.fecha).toLocaleDateString() : ''}
                                                </small>
                                            </div>
                                            {resena.comentario ? (
                                                <p className="text-secondary small mb-0 mt-2">{resena.comentario}</p>
                                            ) : (
                                                <p className="text-muted small fst-italic mb-0 mt-2">Sin comentario escrito.</p>
                                            )}
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    ) : (
                        <div className="bg-white p-4 rounded-4 shadow-sm text-center text-muted">
                            <span style={{ fontSize: '2rem' }}>💬</span>
                            <p className="mb-0 mt-2 small">Sé el primero en calificar a este establecimiento.</p>
                        </div>
                    )}
                </div>

                {/* Modal para dejar reseña */}
                <ModalCalificar
                    show={showModalCalificar}
                    onHide={() => setShowModalCalificar(false)}
                    idProveedor={id}
                    nombreProveedor={proveedor?.nombreEstablecimiento}
                    onSuccess={cargarResenas}
                />
            </Container>
        </div>
    );
}
