import { useEffect, useState, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Spinner, Button } from 'react-bootstrap';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import NavbarPublico from '../components/Navbar/NavbarPublico';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

export default function Busqueda() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    
    const { isLoggedIn, user, loading: authLoading } = useContext(AuthContext);
    const { addToCart } = useContext(CartContext);

    const [resultados, setResultados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (query.trim() === '') {
            setResultados([]);
            setCargando(false);
            return;
        }

        const buscar = async () => {
            try {
                setCargando(true);
                const res = await api.get(`/api/alimentos?q=${encodeURIComponent(query)}`);
                setResultados(res.data || []);
                setError(null);
            } catch (err) {
                console.error("Error buscando:", err);
                setError("Error al realizar la búsqueda");
            } finally {
                setCargando(false);
            }
        };

        buscar();
    }, [query]);

    if (authLoading) return <div className="d-flex justify-content-center align-items-center min-vh-100"><Spinner animation="border" /></div>;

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
                <h3 className="mb-4">Resultados de búsqueda para: <span className="text-primary">"{query}"</span></h3>
                
                {cargando ? (
                    <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
                ) : error ? (
                    <div className="alert alert-danger">{error}</div>
                ) : resultados.length === 0 ? (
                    <div className="alert alert-info text-center py-5">
                        <h4>No se encontraron alimentos que coincidan con "{query}".</h4>
                        <p>Intenta con otros términos como "Banano", "Pollo", etc.</p>
                        <Button as={Link} to="/Restaurantes" variant="primary">Ver Restaurantes</Button>
                    </div>
                ) : (
                    <Row className="g-4">
                        {resultados.map((alimento) => (
                            <Col md={6} lg={4} key={alimento.idAlimento}>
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
                                            <Badge bg="success" className="fs-6">${parseFloat(alimento.precio).toFixed(2)}</Badge>
                                        </div>
                                        <Card.Text className="text-muted small mb-3">
                                            {alimento.categoria}
                                        </Card.Text>
                                        
                                        <div className="mt-auto">
                                            <div className="d-flex justify-content-between mb-3 small">
                                                <span>Disponible: {alimento.cantidad} u.</span>
                                                <span className="text-danger">Vence: {new Date(alimento.fechaVencimiento).toLocaleDateString()}</span>
                                            </div>
                                            <Button 
                                                variant="primary" 
                                                className="w-100 rounded-pill"
                                                onClick={() => addToCart({
                                                    idAlimento: alimento.idAlimento,
                                                    nombre: alimento.nombre,
                                                    precio: alimento.precio,
                                                    categoria: alimento.categoria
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
