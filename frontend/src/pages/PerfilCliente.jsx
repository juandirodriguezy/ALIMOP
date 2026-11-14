import { useContext, useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import { AuthContext } from '../context/AuthContext';

export default function PerfilCliente() {
    const { id } = useParams();
    const { user, updatePerfil, error, loading } = useContext(AuthContext);
    const [editMode, setEditMode] = useState({});
    const [formData, setFormData] = useState({
        nombreUsuario: user?.nombreUsuario || '',
        correo: user?.correo || '',
        contrasena: user?.contrasena || ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const toggleEdit = (field) => {
        setEditMode(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await updatePerfil(formData);
        if (result.success) {
            setEditMode({});
        }
    };

    if (!user) return <div>Cargando...</div>;

    return (
        <div className="d-flex flex-column min-vh-100">
            <NavbarCliente user={user} />
            
            <main className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
                <Container>
                    <div className="row justify-content-center">
                        <div className="col-md-6 col-lg-5">
                            <Card className="shadow-sm" style={{ borderRadius: '12px' }}>
                                <Card.Body className="p-5">
                                    <div className="text-center mb-4">
                                        <img 
                                            src="/img/IconosMenu/cuenta.png" 
                                            alt="Foto de perfil" 
                                            className="rounded-circle" 
                                            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                        />
                                    </div>
                                    
                                    <h2 className="text-center mb-4" style={{ fontSize: '1.8rem', fontWeight: 700 }}>
                                        Mi Perfil
                                    </h2>

                                    {error && <Alert variant="danger">{error}</Alert>}

                                    <Form onSubmit={handleSubmit}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Nombre de Usuario</Form.Label>
                                            <div className="input-group">
                                                <Form.Control
                                                    type="text"
                                                    name="nombreUsuario"
                                                    value={formData.nombreUsuario}
                                                    onChange={handleChange}
                                                    readOnly={!editMode.nombreUsuario}
                                                    required
                                                />
                                                <Button
                                                    variant="outline-secondary"
                                                    onClick={() => toggleEdit('nombreUsuario')}
                                                >
                                                    {editMode.nombreUsuario ? '✓' : 'Editar'}
                                                </Button>
                                            </div>
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Label>Correo Electrónico</Form.Label>
                                            <div className="input-group">
                                                <Form.Control
                                                    type="email"
                                                    name="correo"
                                                    value={formData.correo}
                                                    onChange={handleChange}
                                                    readOnly={!editMode.correo}
                                                    required
                                                />
                                                <Button
                                                    variant="outline-secondary"
                                                    onClick={() => toggleEdit('correo')}
                                                >
                                                    {editMode.correo ? '✓' : 'Editar'}
                                                </Button>
                                            </div>
                                        </Form.Group>

                                        <Form.Group className="mb-4">
                                            <Form.Label>Contraseña</Form.Label>
                                            <div className="input-group">
                                                <Form.Control
                                                    type={editMode.contrasena ? 'text' : 'password'}
                                                    name="contrasena"
                                                    value={formData.contrasena}
                                                    onChange={handleChange}
                                                    readOnly={!editMode.contrasena}
                                                    required
                                                />
                                                <Button
                                                    variant="outline-secondary"
                                                    onClick={() => toggleEdit('contrasena')}
                                                >
                                                    {editMode.contrasena ? '✓' : 'Editar'}
                                                </Button>
                                            </div>
                                        </Form.Group>

                                        <Button
                                            variant="primary"
                                            type="submit"
                                            className="w-100 mb-3"
                                            disabled={loading || !Object.values(editMode).some(v => v)}
                                        >
                                            {loading ? 'Guardando...' : 'Guardar Cambios'}
                                        </Button>
                                    </Form>

                                    <div className="d-grid">
                                        <Button 
                                            variant="danger" 
                                            onClick={() => {
                                                if (confirm('¿Estás seguro de que quieres eliminar tu cuenta?')) {
                                                    // Implementar eliminación
                                                }
                                            }}
                                        >
                                            Eliminar Cuenta
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </div>
                    </div>
                </Container>
            </main>

            <footer className="bg-dark text-white text-center py-4">
                <h2 className="h5">TODOS LOS DERECHOS RESERVADOS</h2>
                <p className="small mb-0">ALIMOP.com S.A.S. NIT 1463718-8. Calle 85 #45-49 Piso 5, Bogotá, Colombia</p>
            </footer>
        </div>
    );
}
