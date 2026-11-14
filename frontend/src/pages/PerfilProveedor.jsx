import { useContext, useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';

export default function PerfilProveedor() {
    const { id } = useParams();
    const { user, updatePerfil, error, loading } = useContext(AuthContext);
    const [editMode, setEditMode] = useState({});
    const [formData, setFormData] = useState({
        nombrePropietario: user?.nombrePropietario || user?.nombreUsuario || '',
        correo: user?.correo || '',
        contrasena: user?.contrasena || '',
        nombreEstablecimiento: user?.nombreEstablecimiento || '',
        direccionEstablecimiento: user?.direccionEstablecimiento || '',
        telefonoEstablecimiento: user?.telefonoEstablecimiento || ''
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
            <NavbarProveedor user={user} />
            
            <main className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
                <Container>
                    <div className="row justify-content-center">
                        <div className="col-md-8 col-lg-6">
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
                                        Mi Perfil - Proveedor
                                    </h2>

                                    {error && <Alert variant="danger">{error}</Alert>}

                                    <Form onSubmit={handleSubmit}>
                                        {/* Datos del Propietario */}
                                        <h5 className="text-success mb-3">Datos del Propietario</h5>
                                        
                                        <Form.Group className="mb-3">
                                            <Form.Label>Nombre del Propietario</Form.Label>
                                            <div className="input-group">
                                                <Form.Control
                                                    type="text"
                                                    name="nombrePropietario"
                                                    value={formData.nombrePropietario}
                                                    onChange={handleChange}
                                                    readOnly={!editMode.nombrePropietario}
                                                    required
                                                />
                                                <Button
                                                    variant="outline-success"
                                                    onClick={() => toggleEdit('nombrePropietario')}
                                                >
                                                    {editMode.nombrePropietario ? '✓' : 'Editar'}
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
                                                    variant="outline-success"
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
                                                    variant="outline-success"
                                                    onClick={() => toggleEdit('contrasena')}
                                                >
                                                    {editMode.contrasena ? '✓' : 'Editar'}
                                                </Button>
                                            </div>
                                        </Form.Group>

                                        {/* Datos del Establecimiento */}
                                        <h5 className="text-success mb-3">Datos del Establecimiento</h5>

                                        <Form.Group className="mb-3">
                                            <Form.Label>Nombre del Establecimiento</Form.Label>
                                            <div className="input-group">
                                                <Form.Control
                                                    type="text"
                                                    name="nombreEstablecimiento"
                                                    value={formData.nombreEstablecimiento}
                                                    onChange={handleChange}
                                                    readOnly={!editMode.nombreEstablecimiento}
                                                    required
                                                />
                                                <Button
                                                    variant="outline-success"
                                                    onClick={() => toggleEdit('nombreEstablecimiento')}
                                                >
                                                    {editMode.nombreEstablecimiento ? '✓' : 'Editar'}
                                                </Button>
                                            </div>
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Label>Dirección</Form.Label>
                                            <div className="input-group">
                                                <Form.Control
                                                    type="text"
                                                    name="direccionEstablecimiento"
                                                    value={formData.direccionEstablecimiento}
                                                    onChange={handleChange}
                                                    readOnly={!editMode.direccionEstablecimiento}
                                                    required
                                                />
                                                <Button
                                                    variant="outline-success"
                                                    onClick={() => toggleEdit('direccionEstablecimiento')}
                                                >
                                                    {editMode.direccionEstablecimiento ? '✓' : 'Editar'}
                                                </Button>
                                            </div>
                                        </Form.Group>

                                        <Form.Group className="mb-4">
                                            <Form.Label>Teléfono</Form.Label>
                                            <div className="input-group">
                                                <Form.Control
                                                    type="tel"
                                                    name="telefonoEstablecimiento"
                                                    value={formData.telefonoEstablecimiento}
                                                    onChange={handleChange}
                                                    readOnly={!editMode.telefonoEstablecimiento}
                                                    required
                                                />
                                                <Button
                                                    variant="outline-success"
                                                    onClick={() => toggleEdit('telefonoEstablecimiento')}
                                                >
                                                    {editMode.telefonoEstablecimiento ? '✓' : 'Editar'}
                                                </Button>
                                            </div>
                                        </Form.Group>

                                        <Button
                                            variant="success"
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
