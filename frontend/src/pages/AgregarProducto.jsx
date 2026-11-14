import { useContext, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';
import '../styles/ProviderPanel.css';

export default function AgregarProducto() {
    const { user } = useContext(AuthContext);
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: '',
        tipoAlimento: '',
        descripcion: '',
        valorUnidad: '',
        cantidad: '',
        fechaProduccion: '',
        fechaVencimiento: '',
        clase: '',
        nivel: '',
        manipulacion: '',
        conservacion: ''
    });
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);

    if (!user || user.tipo !== 'Proveedor') {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    const handleChange = (e) => {
        const { name, value, type, files } = e.target;
        if (type === 'file') {
            setFormData(prev => ({ ...prev, [name]: files[0] }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setEnviando(true);
        setError(null);

        try {
            const token = localStorage.getItem('token');
            const dataForm = new FormData();
            
            // Agregar datos de texto
            Object.keys(formData).forEach(key => {
                if (key !== 'imagen' && formData[key]) {
                    dataForm.append(key, formData[key]);
                }
            });
            dataForm.append('idProveedor', id);
            
            // Agregar archivo de imagen si existe
            if (formData.imagen) {
                dataForm.append('imagen', formData.imagen);
            }

            const response = await fetch('http://localhost:8080/api/alimentos', {
                method: 'POST',
                headers: {
                    // Fetch establece el Content-Type adecuado con el boundary para FormData automáticamente
                    'Authorization': `Bearer ${token}`
                },
                body: dataForm
            });

            if (!response.ok) {
                const resData = await response.json().catch(() => ({}));
                throw new Error(resData.message || 'Error al agregar producto');
            }

            // Éxito
            navigate(`/misProductos/${id}`);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Ocurrió un error al intentar guardar el producto.');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100" style={{backgroundColor: '#f5f7fa'}}>
            <NavbarProveedor user={user} />

            <div className="provider-header">
                <div className="container">
                    <h1>Agregar Nuevo Producto</h1>
                    <p>Complete el formulario para agregar un producto a tu catálogo</p>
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

                                <form onSubmit={handleSubmit}>
                                    {/* Información básica */}
                                    <h3 className="mb-4" style={{fontSize: '1.3rem', fontWeight: '700', color: '#2c3e50'}}>
                                        Información Básica
                                    </h3>

                                    <div className="row g-3 mb-4">
                                        <div className="col-md-6">
                                            <label className="form-label">Nombre del Producto *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="nombre"
                                                value={formData.nombre}
                                                onChange={handleChange}
                                                placeholder="Ej: Costilla de cerdo"
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">Tipo de Alimento *</label>
                                            <select
                                                className="form-select"
                                                name="tipoAlimento"
                                                value={formData.tipoAlimento}
                                                onChange={handleChange}
                                                required
                                            >
                                                <option value="">Selecciona un tipo</option>
                                                <option value="Proteina">Proteína (Carnes)</option>
                                                <option value="Fruta">Fruta</option>
                                                <option value="Verdura">Verdura</option>
                                                <option value="Lacteo">Lácteo</option>
                                                <option value="Grano">Grano</option>
                                                <option value="Enlatado">Enlatado</option>
                                                <option value="Bebida">Bebida</option>
                                                <option value="Otros">Otros</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label">Imagen del Producto (Opcional)</label>
                                        <input
                                            type="file"
                                            className="form-control"
                                            name="imagen"
                                            onChange={handleChange}
                                            accept="image/*"
                                        />
                                        <small className="text-muted">Sube una foto real de tu producto. Máx 5MB.</small>
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label">Descripción</label>
                                        <textarea
                                            className="form-control"
                                            name="descripcion"
                                            value={formData.descripcion}
                                            onChange={handleChange}
                                            rows="3"
                                            placeholder="Describe tu producto..."
                                        ></textarea>
                                    </div>

                                    {/* Precios y cantidades */}
                                    <h3 className="mb-4" style={{fontSize: '1.3rem', fontWeight: '700', color: '#2c3e50'}}>
                                        Precios y Cantidades
                                    </h3>

                                    <div className="row g-3 mb-4">
                                        <div className="col-md-6">
                                            <label className="form-label">Precio Unitario ($) *</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                name="valorUnidad"
                                                value={formData.valorUnidad}
                                                onChange={handleChange}
                                                step="0.01"
                                                placeholder="0.00"
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">Cantidad Disponible *</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                name="cantidad"
                                                value={formData.cantidad}
                                                onChange={handleChange}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* Fechas */}
                                    <h3 className="mb-4" style={{fontSize: '1.3rem', fontWeight: '700', color: '#2c3e50'}}>
                                        Información de Fechas
                                    </h3>

                                    <div className="row g-3 mb-4">
                                        <div className="col-md-6">
                                            <label className="form-label">Fecha de Producción</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                name="fechaProduccion"
                                                value={formData.fechaProduccion}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">Fecha de Vencimiento</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                name="fechaVencimiento"
                                                value={formData.fechaVencimiento}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>

                                    {/* Clasificación */}
                                    <h3 className="mb-4" style={{fontSize: '1.3rem', fontWeight: '700', color: '#2c3e50'}}>
                                        Clasificación del Producto
                                    </h3>

                                    <div className="row g-3 mb-4">
                                        <div className="col-md-6">
                                            <label className="form-label d-flex align-items-center">
                                                Clase
                                                <span className="ms-2 position-relative" style={{ cursor: 'help' }} onMouseEnter={(e) => e.currentTarget.querySelector('div').style.display = 'block'} onMouseLeave={(e) => e.currentTarget.querySelector('div').style.display = 'none'}>
                                                    ❓
                                                    <div className="position-absolute bg-dark text-white p-2 rounded shadow" style={{ display: 'none', top: '-5px', left: '100%', marginLeft: '10px', width: 'max-content', maxWidth: '250px', zIndex: 1000, fontSize: '0.85rem', fontWeight: 'normal' }}>
                                                        Categoría de calidad (ej. Premium, Estándar).
                                                    </div>
                                                </span>
                                            </label>
                                            <select className="form-select" name="clase" value={formData.clase} onChange={handleChange}>
                                                <option value="">Selecciona</option>
                                                <option value="Premium">Premium</option>
                                                <option value="Estándar">Estándar</option>
                                                <option value="Económica">Económica</option>
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label d-flex align-items-center">
                                                Nivel
                                                <span className="ms-2 position-relative" style={{ cursor: 'help' }} onMouseEnter={(e) => e.currentTarget.querySelector('div').style.display = 'block'} onMouseLeave={(e) => e.currentTarget.querySelector('div').style.display = 'none'}>
                                                    ❓
                                                    <div className="position-absolute bg-dark text-white p-2 rounded shadow" style={{ display: 'none', top: '-5px', left: '100%', marginLeft: '10px', width: 'max-content', maxWidth: '250px', zIndex: 1000, fontSize: '0.85rem', fontWeight: 'normal' }}>
                                                        Nivel de procesamiento (1: Crudo/Básico, 2: Procesado, 3: Ultraprocesado).
                                                    </div>
                                                </span>
                                            </label>
                                            <select className="form-select" name="nivel" value={formData.nivel} onChange={handleChange}>
                                                <option value="">Selecciona</option>
                                                <option value="Nivel 1">Nivel 1</option>
                                                <option value="Nivel 2">Nivel 2</option>
                                                <option value="Nivel 3">Nivel 3</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="row g-3 mb-4">
                                        <div className="col-md-6">
                                            <label className="form-label d-flex align-items-center">
                                                Manipulación
                                                <span className="ms-2 position-relative" style={{ cursor: 'help' }} onMouseEnter={(e) => e.currentTarget.querySelector('div').style.display = 'block'} onMouseLeave={(e) => e.currentTarget.querySelector('div').style.display = 'none'}>
                                                    ❓
                                                    <div className="position-absolute bg-dark text-white p-2 rounded shadow" style={{ display: 'none', top: '-5px', left: '100%', marginLeft: '10px', width: 'max-content', maxWidth: '250px', zIndex: 1000, fontSize: '0.85rem', fontWeight: 'normal' }}>
                                                        Requisitos para transporte (Frío, Ambiente, Congelado).
                                                    </div>
                                                </span>
                                            </label>
                                            <select className="form-select" name="manipulacion" value={formData.manipulacion} onChange={handleChange}>
                                                <option value="">Selecciona</option>
                                                <option value="Frío">Frío</option>
                                                <option value="Temperatura Ambiente">Temperatura Ambiente</option>
                                                <option value="Congelado">Congelado</option>
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label d-flex align-items-center">
                                                Conservación
                                                <span className="ms-2 position-relative" style={{ cursor: 'help' }} onMouseEnter={(e) => e.currentTarget.querySelector('div').style.display = 'block'} onMouseLeave={(e) => e.currentTarget.querySelector('div').style.display = 'none'}>
                                                    ❓
                                                    <div className="position-absolute bg-dark text-white p-2 rounded shadow" style={{ display: 'none', top: '-5px', left: '100%', marginLeft: '10px', width: 'max-content', maxWidth: '250px', zIndex: 1000, fontSize: '0.85rem', fontWeight: 'normal' }}>
                                                        Método para mantener en óptimas condiciones.
                                                    </div>
                                                </span>
                                            </label>
                                            <select className="form-select" name="conservacion" value={formData.conservacion} onChange={handleChange}>
                                                <option value="">Selecciona</option>
                                                <option value="Refrigeración">Refrigeración</option>
                                                <option value="Congelación">Congelación</option>
                                                <option value="A Granel">A Granel</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Botones */}
                                    <div className="d-flex gap-2">
                                        <button
                                            type="submit"
                                            className="btn btn-primary flex-grow-1"
                                            disabled={enviando}
                                        >
                                            {enviando ? 'Agregando...' : '✅ Agregar Producto'}
                                        </button>
                                        <Link to={`/misProductos/${id}`} className="btn btn-outline-secondary">
                                            Cancelar
                                        </Link>
                                    </div>
                                </form>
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
