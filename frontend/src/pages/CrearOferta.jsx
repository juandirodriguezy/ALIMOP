import { useContext, useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import '../styles/ProviderPanel.css';

export default function CrearOferta() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const navigate = useNavigate();
    const [productos, setProductos] = useState([]);
    const [formData, setFormData] = useState({
        idAlimento: '',
        porcentajeDescuento: '',
        fechaInicio: '',
        fechaFin: ''
    });
    const [precioOriginal, setPrecioOriginal] = useState(0);
    const [precioDescuento, setPrecioDescuento] = useState(0);
    const [cargando, setCargando] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProductos = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:8080/api/alimentos/proveedor/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) throw new Error('Error fetching productos');
                const data = await response.json();
                setProductos(data.alimentos || []);
            } catch (err) {
                setError('Error al cargar los productos');
            } finally {
                setCargando(false);
            }
        };

        if (id) fetchProductos();
    }, [id]);

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    const handleProductoChange = (e) => {
        const idAlimento = e.target.value;
        setFormData(prev => ({...prev, idAlimento}));
        
        const producto = productos.find(p => p.idAlimento === parseInt(idAlimento));
        if (producto) {
            setPrecioOriginal(producto.valorUnidad);
        }
    };

    const handleDescuentoChange = (e) => {
        const porcentaje = parseFloat(e.target.value) || 0;
        setFormData(prev => ({...prev, porcentajeDescuento: porcentaje}));
        const nuevoPrice = precioOriginal * (1 - porcentaje / 100);
        setPrecioDescuento(nuevoPrice);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setEnviando(true);
        setError(null);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8080/api/ofertas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) throw new Error('Error al crear oferta');
            navigate(`/misProductos/${id}`);
        } catch (err) {
            setError(err.message || 'Error al crear la oferta');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            <div className="provider-header">
                <div className="container">
                    <h1>Crear Nueva Oferta</h1>
                    <p>Crea ofertas especiales para tus productos</p>
                </div>
            </div>

            <main className="flex-grow-1">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-8 mx-auto">
                            <div className="form-section">
                                {error && (
                                    <div className="alert alert-danger" role="alert">
                                        {error}
                                    </div>
                                )}

                                {cargando ? (
                                    <div className="text-center py-4">Cargando productos...</div>
                                ) : (
                                    <form onSubmit={handleSubmit}>
                                        <h3 className="mb-4" style={{fontSize: '1.3rem', fontWeight: '700', color: '#2c3e50'}}>
                                            Selecciona un Producto
                                        </h3>

                                        <div className="mb-4">
                                            <label className="form-label">Producto *</label>
                                            <select
                                                className="form-select"
                                                value={formData.idAlimento}
                                                onChange={handleProductoChange}
                                                required
                                            >
                                                <option value="">Selecciona un producto</option>
                                                {productos.map(p => (
                                                    <option key={p.idAlimento} value={p.idAlimento}>
                                                        {p.nombre} - ${p.valorUnidad}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {precioOriginal > 0 && (
                                            <div className="info-box mb-4">
                                                <div className="info-box-title">Información de Precios</div>
                                                <div style={{marginTop: '0.5rem'}}>
                                                    <div>
                                                        <strong>Precio Original:</strong> ${precioOriginal.toFixed(2)}
                                                    </div>
                                                    {precioDescuento > 0 && (
                                                        <div>
                                                            <strong style={{color: '#155724'}}>Precio con Descuento:</strong> <span style={{color: '#155724'}}>${precioDescuento.toFixed(2)}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <h3 className="mb-4" style={{fontSize: '1.3rem', fontWeight: '700', color: '#2c3e50'}}>
                                            Detalles de la Oferta
                                        </h3>

                                        <div className="row g-3 mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label">Porcentaje de Descuento (%) *</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    name="porcentajeDescuento"
                                                    value={formData.porcentajeDescuento}
                                                    onChange={handleDescuentoChange}
                                                    min="0"
                                                    max="100"
                                                    step="1"
                                                    placeholder="Ej: 20"
                                                    required
                                                />
                                                <small className="text-muted">Ingresa el porcentaje de descuento</small>
                                            </div>
                                        </div>

                                        <h3 className="mb-4" style={{fontSize: '1.3rem', fontWeight: '700', color: '#2c3e50'}}>
                                            Duración de la Oferta
                                        </h3>

                                        <div className="row g-3 mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label">Fecha de Inicio *</label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    name="fechaInicio"
                                                    value={formData.fechaInicio}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label">Fecha de Fin *</label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    name="fechaFin"
                                                    value={formData.fechaFin}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        {/* Botones */}
                                        <div className="d-flex gap-2">
                                            <button
                                                type="submit"
                                                className="btn btn-primary flex-grow-1"
                                                disabled={enviando}
                                            >
                                                {enviando ? 'Creando...' : '🏷️ Crear Oferta'}
                                            </button>
                                            <Link to={`/misProductos/${id}`} className="btn btn-outline-secondary">
                                                Cancelar
                                            </Link>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="bg-light py-4 mt-5">
                <div className="container text-center text-muted">
                    <p>&copy; 2026 ALIMOP</p>
                </div>
            </footer>
        </div>
    );
}
