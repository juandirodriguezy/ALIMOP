import { useContext } from 'react';
import { Container, Row, Col, Card, Button, Form, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import NavbarPublico from '../components/Navbar/NavbarPublico';
import NavbarCliente from '../components/Navbar/NavbarCliente';

export default function Carrito() {
    const { cart, updateQuantity, removeFromCart, cartTotal, clearCart } = useContext(CartContext);
    const { isLoggedIn, user } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleCheckout = () => {
        // Redirigir a la futura página de checkout
        navigate('/checkout');
    };

    return (
        <div className="d-flex flex-column min-vh-100 bg-light">
            {/* Renderizar el Navbar correcto según el estado de sesión */}
            {isLoggedIn && user?.tipo === 'Cliente' ? (
                <NavbarCliente user={user} />
            ) : (
                <NavbarPublico />
            )}

            <Container className="py-5 flex-grow-1">
                <h2 className="mb-4 fw-bold" style={{ color: '#2c3e50' }}>Tu Carrito de Compras</h2>

                {cart.length === 0 ? (
                    <Card className="text-center p-5 shadow-sm border-0 rounded-4">
                        <Card.Body>
                            <h4 className="text-muted mb-4">Tu carrito está vacío</h4>
                            <Button as={Link} to="/inicio" variant="primary" size="lg" className="rounded-pill px-4">
                                Explorar Alimentos
                            </Button>
                        </Card.Body>
                    </Card>
                ) : (
                    <Row className="g-4">
                        <Col lg={8}>
                            <Card className="shadow-sm border-0 rounded-4 overflow-hidden">
                                <Table responsive hover className="mb-0 align-middle text-center">
                                    <thead className="bg-light text-muted">
                                        <tr>
                                            <th className="text-start ps-4">Producto</th>
                                            <th>Precio Unit.</th>
                                            <th style={{ width: '150px' }}>Cantidad</th>
                                            <th>Subtotal</th>
                                            <th>Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cart.map((item) => {
                                            const precio = parseFloat(item.precio || item.valorUnidad || 0);
                                            const subtotal = precio * item.cantidadCompra;
                                            
                                            return (
                                                <tr key={item.idAlimento}>
                                                    <td className="text-start ps-4 fw-semibold text-dark">
                                                        {item.nombre}
                                                        <br/>
                                                        <small className="text-muted">{item.categoria || item.tipoAlimento}</small>
                                                    </td>
                                                    <td>${precio.toFixed(2)}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center justify-content-center">
                                                            <Button 
                                                                variant="outline-secondary" 
                                                                size="sm"
                                                                onClick={() => updateQuantity(item.idAlimento, item.cantidadCompra - 1)}
                                                            >
                                                                -
                                                            </Button>
                                                            <Form.Control 
                                                                className="mx-2 text-center" 
                                                                value={item.cantidadCompra} 
                                                                readOnly 
                                                                style={{ width: '50px' }}
                                                            />
                                                            <Button 
                                                                variant="outline-secondary" 
                                                                size="sm"
                                                                onClick={() => updateQuantity(item.idAlimento, item.cantidadCompra + 1)}
                                                            >
                                                                +
                                                            </Button>
                                                        </div>
                                                    </td>
                                                    <td className="fw-bold text-primary">${subtotal.toFixed(2)}</td>
                                                    <td>
                                                        <Button 
                                                            variant="link" 
                                                            className="text-danger p-0"
                                                            onClick={() => removeFromCart(item.idAlimento)}
                                                        >
                                                            🗑️
                                                        </Button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </Table>
                            </Card>
                            
                            <div className="mt-3 text-start">
                                <Button variant="outline-danger" size="sm" onClick={clearCart}>
                                    Vaciar Carrito
                                </Button>
                            </div>
                        </Col>

                        <Col lg={4}>
                            <Card className="shadow-sm border-0 rounded-4">
                                <Card.Body className="p-4">
                                    <h5 className="fw-bold mb-4">Resumen del Pedido</h5>
                                    
                                    <div className="d-flex justify-content-between mb-3 text-muted">
                                        <span>Subtotal ({cart.length} items)</span>
                                        <span>${cartTotal.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-3 text-muted">
                                        <span>Envío estimado</span>
                                        <span>Calculado en el checkout</span>
                                    </div>
                                    
                                    <hr />
                                    
                                    <div className="d-flex justify-content-between mb-4">
                                        <span className="fw-bold fs-5">Total</span>
                                        <span className="fw-bold fs-5 text-primary">${cartTotal.toFixed(2)}</span>
                                    </div>

                                    <Button 
                                        variant="success" 
                                        size="lg" 
                                        className="w-100 rounded-pill fw-bold"
                                        onClick={handleCheckout}
                                    >
                                        Proceder al Pago
                                    </Button>

                                    {!isLoggedIn && (
                                        <div className="mt-3 text-center text-muted small">
                                            Puedes comprar como invitado o <Link to="/login">iniciar sesión</Link>
                                        </div>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                )}
            </Container>
        </div>
    );
}
