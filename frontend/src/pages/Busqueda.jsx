import { useEffect, useState, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Spinner, Button } from 'react-bootstrap';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import NavbarPublico from '../components/Navbar/NavbarPublico';
import FiltrosAlimentos from '../components/Filtros/FiltrosAlimentos';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

export default function Busqueda() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    
    const { isLoggedIn, user, loading: authLoading } = useContext(AuthContext);
    const { addToCart } = useContext(CartContext);

    const [filtros, setFiltros] = useState({
        categoria: 'Todas',
        clase: 'Todas',
        minPrecio: '',
        maxPrecio: '',
        orden: 'recientes'
    });

    const [resultados, setResultados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const handleFiltroChange = (campo, valor) => {
        setFiltros(prev => ({ ...prev, [campo]: valor }));
    };

    const handleLimpiarFiltros = () => {
        setFiltros({
            categoria: 'Todas',
            clase: 'Todas',
            minPrecio: '',
            maxPrecio: '',
            orden: 'recientes'
        });
    };

    useEffect(() => {
        const buscar = async () => {
            try {
                setCargando(true);
                const params = new URLSearchParams();
                if (query.trim()) params.append('q', query.trim());
                if (filtros.categoria && filtros.categoria !== 'Todas') params.append('categoria', filtros.categoria);
                if (filtros.clase && filtros.clase !== 'Todas') params.append('clase', filtros.clase);
                if (filtros.minPrecio) params.append('minPrecio', filtros.minPrecio);
                if (filtros.maxPrecio) params.append('maxPrecio', filtros.maxPrecio);
                if (filtros.orden) params.append('orden', filtros.orden);

                const res = await api.get(`/api/alimentos?${params.toString()}`);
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
    }, [query, filtros]);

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
                <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                    <div>
                        <h2 className="fw-bold mb-1" style={{ color: '#2c3e50' }}>Explorar Alimentos</h2>
                        {query && (
                            <p className="text-muted mb-0">
                                Mostrando resultados para: <span className="text-primary fw-semibold">"{query}"</span>
                            </p>
                        )}
                    </div>
                </div>

                {/* Panel de Filtros Avanzados */}
                <FiltrosAlimentos
                    filtros={filtros}
                    onChangeFiltro={handleFiltroChange}
                    onLimpiarFiltros={handleLimpiarFiltros}
                    totalResultados={resultados.length}
                />
                
                {cargando ? (
                    <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
                ) : error ? (
                    <div className="alert alert-danger">{error}</div>
                ) : resultados.length === 0 ? (
                    <div className="alert alert-info text-center py-5 rounded-4 shadow-sm">
                        <h4>No se encontraron alimentos con los criterios seleccionados.</h4>
                        <p>Intenta ajustar los filtros de precio, cambiar de categoría o buscar otro término.</p>
                        <Button variant="outline-primary" onClick={handleLimpiarFiltros} className="me-2 rounded-pill">
                            Restablecer Filtros
                        </Button>
                        <Button as={Link} to="/restaurantes" variant="primary" className="rounded-pill">
                            Ver Restaurantes
                        </Button>
                    </div>
                ) : (
                    <Row className="g-4">
                        {resultados.map((alimento) => (
                            <Col md={6} lg={4} key={alimento.idAlimento}>
                                <Card className="h-100 shadow-sm border-0 rounded-4 overflow-hidden">
                                    {alimento.imagenUrl ? (
                                        <div style={{ height: '170px', backgroundImage: `url(${alimento.imagenUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
                                    ) : (
                                        <div className="bg-light text-muted d-flex align-items-center justify-content-center border-bottom" style={{ height: '170px' }}>
                                            <span style={{ fontSize: '3.5rem' }}>🍽️</span>
                                        </div>
                                    )}
                                    <Card.Body className="d-flex flex-column p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <Card.Title className="fw-bold mb-0 text-dark fs-5">{alimento.nombre}</Card.Title>
                                            <Badge bg="success" className="fs-6 px-3 py-2 rounded-pill">
                                                ${parseFloat(alimento.precio).toFixed(2)}
                                            </Badge>
                                        </div>

                                        <div className="d-flex gap-2 mb-2 flex-wrap">
                                            <Badge bg="light" className="text-secondary border">
                                                {alimento.categoria}
                                            </Badge>
                                            {alimento.clase && (
                                                <Badge bg={
                                                    alimento.clase.toLowerCase() === 'premium' ? 'warning' :
                                                    alimento.clase.toLowerCase() === 'económica' ? 'success' : 'info'
                                                } className="text-dark">
                                                    {alimento.clase}
                                                </Badge>
                                            )}
                                        </div>

                                        {alimento.nombreEstablecimiento && (
                                            <small className="text-muted d-block mb-3">
                                                🏪 <strong>{alimento.nombreEstablecimiento}</strong>
                                            </small>
                                        )}
                                        
                                        <div className="mt-auto">
                                            <div className="d-flex justify-content-between mb-3 small text-muted">
                                                <span>Stock: <strong>{alimento.cantidad} u.</strong></span>
                                                {alimento.fechaVencimiento && (
                                                    <span className="text-danger fw-semibold">
                                                        Vence: {new Date(alimento.fechaVencimiento).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                            <Button 
                                                variant="primary" 
                                                className="w-100 rounded-pill shadow-sm fw-semibold"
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
