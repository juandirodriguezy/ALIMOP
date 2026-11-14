import { useContext, useState } from 'react';
import { Alert, Button, Container, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import '../../styles/Auth.css';
import NavbarPublico from '../Navbar/NavbarPublico';

export default function RegistroProveedor() {
    const [formData, setFormData] = useState({
        Regnombre: '',
        Regemail: '',
        Regpassword: '',
        Regpassword2: '',
        nombreEstablecimiento: '',
        direccionEstablecimiento: '',
        telefonoEstablecimiento: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const { registro, error, loading } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.Regpassword !== formData.Regpassword2) {
            alert('Las contraseñas no coinciden');
            return;
        }

        const result = await registro(formData, 'proveedor');
        if (result.success) {
            navigate('/login');
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <NavbarPublico />
            
            <div className="bg-primary text-white py-2 text-center">
                <h2 className="h5 mb-0">¡Ayúdanos a reducir la pérdida de alimentos!</h2>
            </div>

            <main className="flex-grow-1 d-flex align-items-center justify-content-center py-5 auth-container">
                <Container>
                    <div className="row justify-content-center">
                        <div className="col-md-8 col-lg-6">
                            <div className="card shadow-sm auth-card">
                                <div className="card-body p-5">
                                    <h2 className="auth-title text-center">
                                        Registra tu tienda
                                    </h2>
                                    <p className="auth-subtitle text-center">
                                        Llene los siguientes campos para el registro de tu tienda
                                    </p>

                                    {error && <Alert variant="danger" className="alert-animation">{error}</Alert>}

                                    <Form onSubmit={handleSubmit}>
                                        <Form.Group className="mb-3 auth-form-group">
                                            <Form.Label>Nombre del Propietario</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="Regnombre"
                                                placeholder="Ingresa el nombre del propietario"
                                                value={formData.Regnombre}
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-3 auth-form-group">
                                            <Form.Label>Correo Electrónico</Form.Label>
                                            <Form.Control
                                                type="email"
                                                name="Regemail"
                                                placeholder="Ingresa un correo electrónico"
                                                value={formData.Regemail}
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-3 auth-form-group">
                                            <Form.Label>Contraseña</Form.Label>
                                            <div className="input-group">
                                                <Form.Control
                                                    type={showPassword ? "text" : "password"}
                                                    name="Regpassword"
                                                    placeholder="Ingresa una contraseña"
                                                    value={formData.Regpassword}
                                                    onChange={handleChange}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    className="password-toggle-btn"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                                >
                                                    {showPassword ? (
                                                        <svg fill="currentColor" viewBox="0 0 24 24" width="18" height="18">
                                                            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                                                        </svg>
                                                    ) : (
                                                        <svg fill="currentColor" viewBox="0 0 24 24" width="18" height="18">
                                                            <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 001 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm5.31-7.78l3.15 3.15.02-.02c-.29-.33-.57-.64-.87-.94l-2.3-2.19zm6.3 6.3l-1.23-1.23c.33.67.53 1.41.53 2.2 0 2.76-2.24 5-5 5-.79 0-1.53-.2-2.2-.53l-1.23 1.23c1.26.51 2.65.8 4.1.8 2.76 0 5-2.24 5-5 0-1.45-.29-2.84-.8-4.1z"/>
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                        </Form.Group>

                                        <Form.Group className="mb-3 auth-form-group">
                                            <Form.Label>Confirmar Contraseña</Form.Label>
                                            <Form.Control
                                                type="password"
                                                name="Regpassword2"
                                                placeholder="Confirme su contraseña"
                                                value={formData.Regpassword2}
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-3 auth-form-group">
                                            <Form.Label>Nombre del Establecimiento</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="nombreEstablecimiento"
                                                placeholder="Nombre del establecimiento"
                                                value={formData.nombreEstablecimiento}
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-3 auth-form-group">
                                            <Form.Label>Dirección del Establecimiento</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="direccionEstablecimiento"
                                                placeholder="Dirección del establecimiento"
                                                value={formData.direccionEstablecimiento}
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-4 auth-form-group">
                                            <Form.Label>Teléfono del Establecimiento</Form.Label>
                                            <Form.Control
                                                type="tel"
                                                name="telefonoEstablecimiento"
                                                placeholder="Teléfono del establecimiento"
                                                value={formData.telefonoEstablecimiento}
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>

                                        <Button
                                            type="submit"
                                            className="w-100 mb-3 auth-submit-btn"
                                            disabled={loading}
                                        >
                                            {loading ? 'Registrando...' : 'Registrarse'}
                                        </Button>

                                        <p className="text-center auth-footer-link">
                                            ¿Ya tienes tu tienda registrada?{' '}
                                            <Link to="/login">
                                                Inicia sesión aquí
                                            </Link>
                                        </p>
                                    </Form>
                                </div>
                            </div>
                        </div>
                    </div>
                </Container>
            </main>

            <footer className="auth-footer">
                <h2>TODOS LOS DERECHOS RESERVADOS</h2>
                <p>ALIMOP.com S.A.S. NIT 1463718-8. Calle 85 #45-49 Piso 5, Bogotá, Colombia</p>
            </footer>
        </div>
    );
}
