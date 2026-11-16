import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Modal, Button, Form, Spinner, Row, Col } from 'react-bootstrap';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import '../styles/ProviderPanel.css';

export default function MisProductos() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const { showToast } = useToast();
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    // Estados para modal de Eliminación
    const [showModalEliminar, setShowModalEliminar] = useState(false);
    const [productoAEliminar, setProductoAEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    // Estados para modal de Edición
    const [showModalEditar, setShowModalEditar] = useState(false);
    const [productoAEditar, setProductoAEditar] = useState(null);
    const [editando, setEditando] = useState(false);
    const [editFormData, setEditFormData] = useState({
        nombre: '',
        tipoAlimento: '',
        valorUnidad: '',
        cantidad: '',
        fechaProduccion: '',
        fechaVencimiento: '',
        clase: '',
        nivel: '',
        manipulacion: '',
        conservacion: ''
    });
    const [editImagen, setEditImagen] = useState(null);

    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        try {
            return new Date(dateString).toISOString().split('T')[0];
        } catch {
            return '';
        }
    };

    useEffect(() => {
        const fetchProductos = async () => {
            try {
                const response = await api.get(`/api/proveedor/${id}`);
                setProductos(response.data.alimentos || []);
                setError(null);
            } catch (err) {
                console.error('Error fetching productos:', err);
                setError('Error al cargar los productos');
                showToast('Error al cargar la lista de productos', 'danger');
            } finally {
                setCargando(false);
            }
        };

        if (id) {
            fetchProductos();
        }
    }, [id, showToast]);

    // Handlers para Eliminación
    const handleAbrirModalEliminar = (producto) => {
        setProductoAEliminar(producto);
        setShowModalEliminar(true);
    };

    const handleConfirmarEliminar = async () => {
        if (!productoAEliminar) return;
        setEliminando(true);

        try {
            await api.delete(`/api/alimentos/${productoAEliminar.idAlimento}`);
            setProductos(prev => prev.filter(p => p.idAlimento !== productoAEliminar.idAlimento));
            showToast(`"${productoAEliminar.nombre}" eliminado exitosamente`, 'success');
            setShowModalEliminar(false);
            setProductoAEliminar(null);
        } catch (err) {
            console.error('Error eliminando producto:', err);
            const msg = err.response?.data?.message || 'Error al eliminar el producto';
            showToast(msg, 'danger');
        } finally {
            setEliminando(false);
        }
    };

    // Handlers para Edición
    const handleAbrirModalEditar = (producto) => {
        setProductoAEditar(producto);
        setEditFormData({
            nombre: producto.nombre || '',
            tipoAlimento: producto.tipoAlimento || producto.tipo_alimento || '',
            valorUnidad: producto.valorUnidad || producto.valor_unidad || '',
            cantidad: producto.cantidad || '',
            fechaProduccion: formatDateForInput(producto.fechaProduccion || producto.fecha_produccion),
            fechaVencimiento: formatDateForInput(producto.fechaVencimiento || producto.fecha_vencimiento),
            clase: producto.clase || '',
            nivel: producto.nivel || '',
            manipulacion: producto.manipulacion || '',
            conservacion: producto.conservacion || ''
        });
        setEditImagen(null);
        setShowModalEditar(true);
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleConfirmarEditar = async (e) => {
        e.preventDefault();
        if (!productoAEditar) return;
        setEditando(true);

        try {
            const dataForm = new FormData();
            Object.keys(editFormData).forEach(key => {
                if (editFormData[key] !== undefined && editFormData[key] !== null) {
                    dataForm.append(key, editFormData[key]);
                }
            });
            dataForm.append('idProveedor', id);

            if (editImagen) {
                dataForm.append('imagen', editImagen);
            }

            const response = await api.put(`/api/alimentos/${productoAEditar.idAlimento}`, dataForm, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const alimentoActualizado = response.data.alimento || {};

            // Actualizar la lista en el estado local
            setProductos(prev => prev.map(p => 
                p.idAlimento === productoAEditar.idAlimento 
                    ? { ...p, ...alimentoActualizado } 
                    : p
            ));

            showToast('¡Producto actualizado correctamente!', 'success');
            setShowModalEditar(false);
            setProductoAEditar(null);
        } catch (err) {
            console.error('Error editando producto:', err);
            const msg = err.response?.data?.message || 'Error al actualizar el producto';
            showToast(msg, 'danger');
        } finally {
            setEditando(false);
        }
    };

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            <div className="provider-header">
                <div className="container">
                    <h1>Mis Productos Activos</h1>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    <div style={{marginBottom: '2rem'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
                            <h2 className="section-title">Productos Activos</h2>
                            <Link to={`/agregarProducto/${id}`} className="btn btn-primary">
                                ➕ Agregar Producto
                            </Link>
                        </div>

                        {cargando ? (
                            <div className="text-center" style={{padding: '2rem'}}>
                                <Spinner animation="border" variant="primary" />
                                <p className="mt-2 text-muted">Cargando productos...</p>
                            </div>
                        ) : productos.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">📦</div>
                                <div className="empty-state-title">No hay productos</div>
                                <div className="empty-state-text">Aún no has agregado ningún producto</div>
                                <Link to={`/agregarProducto/${id}`} className="btn btn-primary">
                                    Crear tu primer producto
                                </Link>
                            </div>
                        ) : (
                            <div className="table-container shadow-sm rounded-4 bg-white p-3">
                                <table className="table align-middle table-hover">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Producto</th>
                                            <th>Categoría</th>
                                            <th>Precio</th>
                                            <th>Stock Disponible</th>
                                            <th className="text-end">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productos.map((producto) => (
                                            <tr key={producto.idAlimento}>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        {producto.imagenUrl ? (
                                                            <img src={producto.imagenUrl} alt={producto.nombre} style={{width: '45px', height: '45px', objectFit: 'cover', borderRadius: '8px', marginRight: '12px'}} />
                                                        ) : (
                                                            <div style={{width: '45px', height: '45px', backgroundColor: '#e9ecef', borderRadius: '8px', marginRight: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem'}}>🍽️</div>
                                                        )}
                                                        <div>
                                                            <strong className="d-block text-dark">{producto.nombre}</strong>
                                                            <small className="text-muted">{producto.clase || 'Estándar'} • {producto.conservacion || 'Ambiente'}</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="badge bg-secondary-subtle text-secondary border">
                                                        {producto.tipoAlimento || producto.tipo_alimento || 'General'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="fw-bold text-success">${Number(producto.valorUnidad || 0).toLocaleString()}</span>
                                                </td>
                                                <td>
                                                    <span className={`badge-stock ${
                                                        producto.cantidad > 10 ? 'active' : 
                                                        producto.cantidad > 0 ? 'low' : 'empty'
                                                    }`}>
                                                        {producto.cantidad} unidades
                                                    </span>
                                                </td>
                                                <td className="text-end">
                                                    <div className="d-inline-flex gap-2">
                                                        <Button 
                                                            variant="outline-primary" 
                                                            size="sm"
                                                            className="rounded-3 px-2 py-1"
                                                            onClick={() => handleAbrirModalEditar(producto)}
                                                            title="Editar producto"
                                                        >
                                                            ✏️ Editar
                                                        </Button>
                                                        <Button 
                                                            variant="outline-danger" 
                                                            size="sm"
                                                            className="rounded-3 px-2 py-1"
                                                            onClick={() => handleAbrirModalEliminar(producto)}
                                                            title="Eliminar producto"
                                                        >
                                                            🗑️ Eliminar
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div style={{marginTop: '2rem'}}>
                        <Link to={`/panel-control/${id}`} className="btn btn-outline-secondary">
                            ← Volver al Panel de Control
                        </Link>
                    </div>
                </div>
            </main>

            {/* MODAL PARA CONFIRMAR ELIMINACIÓN */}
            <Modal show={showModalEliminar} onHide={() => !eliminando && setShowModalEliminar(false)} centered>
                <Modal.Header closeButton={!eliminando}>
                    <Modal.Title className="text-danger">⚠️ Confirmar Eliminación</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    ¿Estás seguro de que deseas eliminar permanentemente el producto <strong>"{productoAEliminar?.nombre}"</strong>?
                    <p className="text-muted small mt-2 mb-0">Esta acción removerá el producto del catálogo y del inventario.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModalEliminar(false)} disabled={eliminando}>
                        Cancelar
                    </Button>
                    <Button variant="danger" onClick={handleConfirmarEliminar} disabled={eliminando}>
                        {eliminando ? (
                            <>
                                <Spinner animation="border" size="sm" className="me-2" />
                                Eliminando...
                            </>
                        ) : (
                            'Sí, eliminar'
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* MODAL PARA EDITAR PRODUCTO */}
            <Modal show={showModalEditar} onHide={() => !editando && setShowModalEditar(false)} size="lg" centered>
                <Modal.Header closeButton={!editando}>
                    <Modal.Title>✏️ Editar Producto</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleConfirmarEditar}>
                    <Modal.Body>
                        <Row className="g-3">
                            <Col md={8}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Nombre del Alimento</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        name="nombre" 
                                        value={editFormData.nombre} 
                                        onChange={handleEditChange} 
                                        required 
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Tipo de Alimento</Form.Label>
                                    <Form.Select 
                                        name="tipoAlimento" 
                                        value={editFormData.tipoAlimento} 
                                        onChange={handleEditChange} 
                                        required
                                    >
                                        <option value="">Selecciona...</option>
                                        <option value="Proteina">Proteína</option>
                                        <option value="Verdura">Verdura</option>
                                        <option value="Fruta">Fruta</option>
                                        <option value="Grano">Grano</option>
                                        <option value="Enlatado">Enlatado</option>
                                        <option value="Lacteo">Lácteo</option>
                                        <option value="Bebida">Bebida</option>
                                        <option value="Otros">Otros</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Precio Unitario ($)</Form.Label>
                                    <Form.Control 
                                        type="number" 
                                        name="valorUnidad" 
                                        value={editFormData.valorUnidad} 
                                        onChange={handleEditChange} 
                                        min="0"
                                        step="50"
                                        required 
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Stock / Cantidad Disponible</Form.Label>
                                    <Form.Control 
                                        type="number" 
                                        name="cantidad" 
                                        value={editFormData.cantidad} 
                                        onChange={handleEditChange} 
                                        min="0"
                                        required 
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Fecha de Producción</Form.Label>
                                    <Form.Control 
                                        type="date" 
                                        name="fechaProduccion" 
                                        value={editFormData.fechaProduccion} 
                                        onChange={handleEditChange} 
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Fecha de Vencimiento</Form.Label>
                                    <Form.Control 
                                        type="date" 
                                        name="fechaVencimiento" 
                                        value={editFormData.fechaVencimiento} 
                                        onChange={handleEditChange} 
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Clase</Form.Label>
                                    <Form.Select name="clase" value={editFormData.clase} onChange={handleEditChange}>
                                        <option value="">Selecciona clase...</option>
                                        <option value="Premium">Premium</option>
                                        <option value="Estándar">Estándar</option>
                                        <option value="Económica">Económica</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Nivel de Procesamiento</Form.Label>
                                    <Form.Select name="nivel" value={editFormData.nivel} onChange={handleEditChange}>
                                        <option value="">Selecciona nivel...</option>
                                        <option value="Nivel 1">Nivel 1 (Sin procesar / Mínimo)</option>
                                        <option value="Nivel 2">Nivel 2 (Ingredientes culinarios)</option>
                                        <option value="Nivel 3">Nivel 3 (Alimentos procesados)</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Manipulación</Form.Label>
                                    <Form.Select name="manipulacion" value={editFormData.manipulacion} onChange={handleEditChange}>
                                        <option value="">Selecciona manipulación...</option>
                                        <option value="Frío">Cadena de Frío</option>
                                        <option value="Temperatura Ambiente">Temperatura Ambiente</option>
                                        <option value="Congelado">Congelado</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Conservación</Form.Label>
                                    <Form.Select name="conservacion" value={editFormData.conservacion} onChange={handleEditChange}>
                                        <option value="">Selecciona conservación...</option>
                                        <option value="Refrigeración">Refrigeración</option>
                                        <option value="Congelación">Congelación</option>
                                        <option value="A Granel">A Granel</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold">Cambiar Imagen (Opcional)</Form.Label>
                                    <Form.Control 
                                        type="file" 
                                        accept="image/*"
                                        onChange={(e) => setEditImagen(e.target.files[0] || null)}
                                    />
                                    {productoAEditar?.imagenUrl && !editImagen && (
                                        <div className="mt-2 d-flex align-items-center gap-2">
                                            <span className="small text-muted">Imagen actual:</span>
                                            <img src={productoAEditar.imagenUrl} alt="Preview" style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '4px' }} />
                                        </div>
                                    )}
                                </Form.Group>
                            </Col>
                        </Row>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModalEditar(false)} disabled={editando}>
                            Cancelar
                        </Button>
                        <Button variant="primary" type="submit" disabled={editando}>
                            {editando ? (
                                <>
                                    <Spinner animation="border" size="sm" className="me-2" />
                                    Guardando...
                                </>
                            ) : (
                                '💾 Guardar Cambios'
                            )}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            <footer className="bg-light py-4 mt-5">
                <div className="container text-center text-muted">
                    <p>&copy; 2026 ALIMOP</p>
                </div>
            </footer>
        </div>
    );
}
