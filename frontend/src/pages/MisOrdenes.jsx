import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import ModalCalificar from '../components/Resenas/ModalCalificar';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Badge, Button, Form, Spinner } from 'react-bootstrap';
import '../styles/ProviderPanel.css';

export default function MisOrdenes() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const [ordenes, setOrdenes] = useState([]);
    const [modalCalificar, setModalCalificar] = useState({
        show: false,
        idProveedor: null,
        nombreProveedor: '',
        idFacturaVenta: null
    });
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const isProveedor = user?.tipo === 'Proveedor';

    const fetchOrdenes = async () => {
        try {
            setCargando(true);
            const endpoint = isProveedor 
                ? `/api/pedidos/proveedor/${id}` 
                : `/api/pedidos/cliente/${id}`;
            
            const response = await api.get(endpoint);
            setOrdenes(response.data.pedidos || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError('No se pudieron cargar las órdenes. Inténtalo más tarde.');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        if (user && id) {
            fetchOrdenes();
        }
    }, [id, user, isProveedor]);

    const handleActualizarEstado = async (idFactura, nuevoEstado) => {
        try {
            await api.patch(`/api/pedidos/proveedor/${id}/estado/${idFactura}`, { estado: nuevoEstado });
            // Actualizar estado local
            setOrdenes(ordenes.map(ord => 
                ord.id_factura_venta === idFactura ? { ...ord, estado: nuevoEstado } : ord
            ));
        } catch (err) {
            alert('Error al actualizar el estado');
        }
    };

    if (!user) {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            {isProveedor ? <NavbarProveedor user={user} /> : <NavbarCliente user={user} />}

            <div className="provider-header" style={{ background: isProveedor ? '#2c3e50' : '#3b5bdb' }}>
                <div className="container">
                    <h1 className="text-white">Mis Órdenes</h1>
                    <p className="text-white-50">
                        {isProveedor ? 'Gestiona los pedidos de tus clientes' : 'Historial de tus compras'}
                    </p>
                </div>
            </div>

            <main className="flex-grow-1 py-5">
                <div className="container">
                    {cargando ? (
                        <div className="text-center mt-5"><Spinner animation="border" variant="primary" /></div>
                    ) : error ? (
                        <div className="alert alert-danger">{error}</div>
                    ) : ordenes.length === 0 ? (
                        <div className="empty-state bg-white p-5 rounded-4 shadow-sm text-center">
                            <div className="empty-state-icon display-1 mb-3">📝</div>
                            <h3 className="empty-state-title">No hay órdenes</h3>
                            <p className="empty-state-text text-muted">
                                {isProveedor 
                                    ? 'Aún no has recibido órdenes de clientes.' 
                                    : 'Aún no has realizado ninguna compra.'}
                            </p>
                            {!isProveedor && (
                                <Link to="/restaurantes" className="btn btn-primary mt-3">Explorar Restaurantes</Link>
                            )}
                        </div>
                    ) : (
                        <div className="table-responsive bg-white rounded-4 shadow-sm p-4">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>ID Orden</th>
                                        <th>Fecha</th>
                                        {isProveedor ? <th>Cliente / Envío</th> : <th>Detalles</th>}
                                        {isProveedor && <th>Producto</th>}
                                        <th>Total / Subtotal</th>
                                        <th>Método de Pago</th>
                                        <th>Estado</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ordenes.map((orden) => (
                                        <tr key={isProveedor ? orden.id_detalle : orden.id_factura_venta}>
                                            <td className="fw-bold">#{orden.id_factura_venta}</td>
                                            <td>{new Date(orden.fecha).toLocaleDateString()}</td>
                                            
                                            {isProveedor ? (
                                                <td>
                                                    <div><strong>{orden.nombre_invitado || orden.nombre_cliente}</strong></div>
                                                    <div className="small text-muted">{orden.direccion_envio || orden.direccion_cliente}</div>
                                                    <div className="small text-muted">{orden.telefono_contacto || orden.telefono_cliente}</div>
                                                </td>
                                            ) : (
                                                <td>
                                                    <div className="small text-muted">Enviado a: {orden.direccion_envio || 'Tu dirección'}</div>
                                                </td>
                                            )}

                                            {isProveedor && (
                                                <td>
                                                    {orden.alimento} <br/>
                                                    <small className="text-muted">{orden.cantidad} x ${parseFloat(orden.precio_unitario).toFixed(2)}</small>
                                                </td>
                                            )}
                                            
                                            <td className="fw-bold text-success">
                                                ${parseFloat(isProveedor ? orden.subtotal : orden.valor_total).toFixed(2)}
                                            </td>
                                            
                                            <td>{orden.metodo_pago}</td>
                                            
                                            <td>
                                                <Badge bg={
                                                    orden.estado.includes('Pagado') ? 'success' :
                                                    orden.estado.includes('Enviado') ? 'primary' :
                                                    orden.estado.includes('Pendiente') ? 'warning' : 'secondary'
                                                }>
                                                    {orden.estado}
                                                </Badge>
                                            </td>

                                            {isProveedor ? (
                                                <td>
                                                    <Form.Select 
                                                        size="sm" 
                                                        value={orden.estado}
                                                        onChange={(e) => handleActualizarEstado(orden.id_factura_venta, e.target.value)}
                                                    >
                                                        <option value="Pendiente de pago">Pendiente de pago</option>
                                                        <option value="Pendiente (Contraentrega)">Pendiente (Contraentrega)</option>
                                                        <option value="Preparando">Preparando</option>
                                                        <option value="Enviado">Enviado</option>
                                                        <option value="Pagado y Entregado">Pagado y Entregado</option>
                                                    </Form.Select>
                                                </td>
                                            ) : (
                                                <td>
                                                    {orden.id_proveedor ? (
                                                        <Button
                                                            variant="outline-warning"
                                                            size="sm"
                                                            className="rounded-pill px-3 fw-semibold text-dark"
                                                            onClick={() => setModalCalificar({
                                                                show: true,
                                                                idProveedor: orden.id_proveedor,
                                                                nombreProveedor: orden.nombre_proveedor || 'Restaurante',
                                                                idFacturaVenta: orden.id_factura_venta
                                                            })}
                                                        >
                                                            ⭐ Calificar
                                                        </Button>
                                                    ) : (
                                                        <span className="text-muted small">-</span>
                                                    )}
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="mt-4">
                        <Link to={isProveedor ? `/panel-control/${id}` : `/inicio/${id}`} className="btn btn-outline-secondary">
                            ⬅ {isProveedor ? 'Volver al Panel de Control' : 'Volver al Inicio'}
                        </Link>
                    </div>

                    <ModalCalificar
                        show={modalCalificar.show}
                        onHide={() => setModalCalificar(prev => ({ ...prev, show: false }))}
                        idProveedor={modalCalificar.idProveedor}
                        nombreProveedor={modalCalificar.nombreProveedor}
                        idFacturaVenta={modalCalificar.idFacturaVenta}
                        onSuccess={fetchOrdenes}
                    />
                </div>
            </main>
        </div>
    );
}
