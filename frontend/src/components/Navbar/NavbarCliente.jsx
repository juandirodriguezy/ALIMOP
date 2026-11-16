import { useContext, useState } from 'react';
import { Button, Container, Dropdown, Form, Nav, Navbar } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import './Navbar.css';

export default function NavbarCliente({ user }) {
    const { logout } = useContext(AuthContext);
    const { cartItemCount } = useContext(CartContext);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/busqueda?q=${encodeURIComponent(searchTerm)}`);
        }
    };

    return (
        <Navbar expand="lg" className="navbar-light bg-light py-3">
            <Container>
                <Navbar.Brand as={Link} to={`/inicio/${user?.id}`} className="d-flex align-items-center">
                    <img
                        src="/img/Logo/Logo.png"
                        alt="Logo ALIMOP"
                        height="40"
                        className="me-3"
                    />
                    <span className="fs-4">ALIMOP</span>
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Form className="mx-auto position-relative search-form d-flex" onSubmit={handleSearch}>
                        <Form.Control
                            type="search"
                            placeholder="Buscar alimentos..."
                            className="me-2 input-busqueda"
                            autoComplete="off"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Button type="submit" variant="primary" className="btn-busqueda px-4 shadow-sm" style={{ fontWeight: '600', borderRadius: '8px' }}>
                            Buscar
                        </Button>
                    </Form>

                    <Nav className="ms-auto">
                        <Nav.Link as={Link} to={`/inicio/${user?.id}`} className="px-3 py-2">Inicio</Nav.Link>
                        <Nav.Link as={Link} to="/restaurantes" className="px-3 py-2">Restaurantes</Nav.Link>
                        <Nav.Link as={Link} to={`/notificaciones/${user?.id}`} className="px-3 py-2">Notificaciones</Nav.Link>
                        <Nav.Link as={Link} to="/carrito" className="px-3 py-2 position-relative">
                            Carrito
                            {cartItemCount > 0 && (
                                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{fontSize: '0.65rem'}}>
                                    {cartItemCount}
                                </span>
                            )}
                        </Nav.Link>
                        <Nav.Link as={Link} to={`/misOrdenes/${user?.id}`} className="px-3 py-2">Mis Órdenes</Nav.Link>
                        
                        <Dropdown className="nav-item">
                            <Dropdown.Toggle as={Nav.Link} className="dropdown-toggle">
                                Usuario: {user?.nombreUsuario}
                            </Dropdown.Toggle>
                            <Dropdown.Menu align="end">
                                <Dropdown.Item as={Link} to={`/perfil/${user?.id}`}>
                                    Mi Perfil
                                </Dropdown.Item>
                                <Dropdown.Divider />
                                <Dropdown.Item onClick={handleLogout}>
                                    Cerrar Sesión
                                </Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}
