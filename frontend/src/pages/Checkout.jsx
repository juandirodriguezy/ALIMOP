import { useContext, useState } from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarPublico from '../components/Navbar/NavbarPublico';

export default function Checkout() {
    const { cart, cartTotal, clearCart } = useContext(CartContext);
    const { isLoggedIn, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [cargando, setCargando] = useState(false);

    // Estado del formulario
    const [formData, setFormData] = useState({
        nombre: user?.nombreUsuario || '',
        direccion: '',
        telefono: '',
        metodoPago: 'efectivo',
        entidadBancaria: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleProcesarPago = async (e) => {
        e.preventDefault();
        setCargando(true);
        
        try {
            // Importar api si no est importado, aqu usaremos fetch localmente o el custom api
            const response = await fetch('http://localhost:8080/api/pedidos/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': localStorage.getItem('token') || ''
                },
                body: JSON.stringify({
                    cart: cart,
                    nombre: formData.nombre,
                    direccion: formData.direccion,
                    telefono: formData.telefono,
                    metodoPago: formData.metodoPago,
                    entidadBancaria: formData.entidadBancaria,
                    id_cliente: isLoggedIn ? user.id : null
                })
            });

            const data = await response.json();

            if (data.success) {
                clearCart();
                if (data.requierePagoExterno && data.redirectUrl) {
                    // Simular redirección a la pasarela (MercadoPago/Stripe)
                    window.location.href = data.redirectUrl;
                } else {
                    alert("¡Pedido realizado con éxito!");
                    if (isLoggedIn && user?.id) {
                        navigate('/misOrdenes/' + user.id);
                    } else {
                        navigate('/inicio');
                    }
                }
            } else {
                alert(data.message || "Error al procesar el pedido");
            }
        } catch (error) {
            console.error("Error en checkout:", error);
            alert("Error de conexión al procesar el pago.");
        } finally {
            setCargando(false);
        }
    };

    if (cart.length === 0) {
        return (
            <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
                <div className="text-center">
                    <h3>Tu carrito está vacío</h3>
                    <Button onClick={() => navigate('/Restaurantes')} variant="primary" className="mt-3">
                        Ver Restaurantes
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="d-flex flex-column min-vh-100 bg-light">
            {isLoggedIn ? <NavbarCliente user={user} /> : <NavbarPublico />}

            <Container className="py-5 flex-grow-1">
                <h2 className="mb-4 fw-bold" style={{ color: '#2c3e50' }}>Finalizar Compra</h2>
                
                <Form onSubmit={handleProcesarPago}>
                    <Row className="g-4">
                        {/* Formulario de Pago / Envío */}
                        <Col lg={8}>
                            <Card className="shadow-sm border-0 rounded-4 mb-4">
                                <Card.Body className="p-4">
                                    <h4 className="fw-bold mb-4">Datos de Envío</h4>
                                    
                                    {!isLoggedIn && (
                                        <div className="alert alert-info small py-2">
                                            Estás comprando como invitado. Puedes <a href="/login" className="alert-link">Iniciar sesión</a> para una compra más rápida.
                                        </div>
                                    )}

                                    <Row className="g-3">
                                        <Col md={12}>
                                            <Form.Group>
                                                <Form.Label>Nombre Completo</Form.Label>
                                                <Form.Control 
                                                    name="nombre"
                                                    value={formData.nombre}
                                                    onChange={handleChange}
                                                    required 
                                                    placeholder="Ej. Juan Pérez" 
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group>
                                                <Form.Label>Dirección de Entrega</Form.Label>
                                                <Form.Control 
                                                    name="direccion"
                                                    value={formData.direccion}
                                                    onChange={handleChange}
                                                    required 
                                                    placeholder="Ej. Calle 123 #45-67" 
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group>
                                                <Form.Label>Teléfono de Contacto</Form.Label>
                                                <Form.Control 
                                                    name="telefono"
                                                    value={formData.telefono}
                                                    onChange={handleChange}
                                                    required 
                                                    placeholder="Ej. 3001234567" 
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                </Card.Body>
                            </Card>

                            <Card className="shadow-sm border-0 rounded-4">
                                <Card.Body className="p-4">
                                    <h4 className="fw-bold mb-4">Método de Pago</h4>
                                    
                                    <Form.Group className="mb-3">
                                        <Form.Check 
                                            type="radio" 
                                            label="Efectivo al recibir"
                                            name="metodoPago"
                                            value="efectivo"
                                            checked={formData.metodoPago === 'efectivo'}
                                            onChange={handleChange}
                                        />
                                        <Form.Check 
                                            type="radio" 
                                            label="Tarjeta / PSE"
                                            name="metodoPago"
                                            value="tarjeta"
                                            checked={formData.metodoPago === 'tarjeta'}
                                            onChange={handleChange}
                                            className="mt-2"
                                        />
                                    </Form.Group>

                                    {formData.metodoPago === 'tarjeta' && (
                                        <Row className="g-3 mt-2">
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Entidad Bancaria</Form.Label>
                                                    <Form.Select 
                                                        name="entidadBancaria"
                                                        value={formData.entidadBancaria}
                                                        onChange={handleChange}
                                                        required={formData.metodoPago === 'tarjeta'}
                                                    >
                                                        <option value="">Seleccione un banco...</option>
                                                        <option value="Bancolombia">Bancolombia</option>
                                                        <option value="Davivienda">Davivienda</option>
                                                        <option value="Nequi">Nequi</option>
                                                        <option value="Daviplata">Daviplata</option>
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>

                        {/* Resumen Lateral */}
                        <Col lg={4}>
                            <Card className="shadow-sm border-0 rounded-4 sticky-top" style={{ top: '20px' }}>
                                <Card.Body className="p-4">
                                    <h5 className="fw-bold mb-4">Resumen de la Compra</h5>
                                    
                                    <div className="mb-4">
                                        {cart.map((item) => (
                                            <div key={item.idAlimento} className="d-flex justify-content-between mb-2 small">
                                                <span className="text-muted">{item.cantidadCompra}x {item.nombre}</span>
                                                <span>${(item.precio * item.cantidadCompra).toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>
                                    
                                    <hr />
                                    
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-muted">Subtotal</span>
                                        <span>${cartTotal.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-4">
                                        <span className="text-muted">Costo de Envío</span>
                                        <span className="text-success">Gratis</span>
                                    </div>
                                    
                                    <div className="d-flex justify-content-between mb-4">
                                        <span className="fw-bold fs-5">Total a Pagar</span>
                                        <span className="fw-bold fs-5 text-primary">${cartTotal.toFixed(2)}</span>
                                    </div>

                                    <Button 
                                        type="submit"
                                        variant="success" 
                                        size="lg" 
                                        className="w-100 rounded-pill fw-bold"
                                        disabled={cargando}
                                    >
                                        {cargando ? 'Procesando...' : 'Confirmar Compra'}
                                    </Button>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Form>
            </Container>
        </div>
    );
}
