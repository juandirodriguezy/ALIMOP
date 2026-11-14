import { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Container, Row, Col, Badge, Spinner } from 'react-bootstrap';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import NavbarPublico from '../components/Navbar/NavbarPublico';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

export default function DetalleProveedor() {
    const { id } = useParams();
    const { isLoggedIn, user, loading: authLoading } = useContext(AuthContext);
    const { addToCart } = useContext(CartContext);
    
    const [proveedor, setProveedor] = useState(null);
    const [alimentos, setAlimentos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        cargarDatos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const cargarDatos = async () => {
        try {
            setCargando(true);
            
            // 1. Obtener perfil del proveedor (ruta pblica)
            const provRes = await api.get(`/api/usuarios/proveedores/${id}/publico`);
            setProveedor(provRes.data.proveedor);

            // 2. Obtener alimentos (ruta pblica o crear una si no existe, por ahora usamos búsqueda o similar)
            // Ya que el backend GET /proveedor/:idProveedor requiere JWT y dice "Solo el dueño puede ver",
            // Necesitamos usar o adaptar una ruta para que los clientes puedan ver los productos de un proveedor.
            // Para probar rápido, pedimos los alimentos a traves de una ruta que no este bloqueada o si está bloqueada, manejamos el error:
            try {
                // NOTA: Si el backend protege esto, se deber cambiar en apiAlimentos.js a futuro.
                const alimRes = await api.get(`/api/alimentos/publico/proveedor/${id}`);
                setAlimentos(alimRes.data.alimentos || []);
            } catch (err) {
                // Si la ruta no existe, temporalmente usamos el buscador sin query (no ideal) o dejamos vacio
                console.warn("Ruta publica de alimentos no encontrada o bloqueada", err);
                const alimRes = await api.get(`/api/alimentos?q=`);
                // Filtrar localmente temporalmente
                const filtrados = (alimRes.data || []).filter(a => parseInt(a.id_proveedor) === parseInt(id));
                setAlimentos(filtrados);
            }
            
            setError(null);
        } catch (err) {
            console.error('Error cargando detalles del proveedor:', err);
            setError('No se pudo cargar la informacin del proveedor');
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
                        <h2 className="fw-bold mb-2">{proveedor.nombreEstablecimiento}</h2>
                        <p className="text-muted mb-0">
                            📍 {proveedor.direccionEstablecimiento} | 📱 {proveedor.telefonoEstablecimiento}
                        </p>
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
            </Container>
        </div>
    );
}
