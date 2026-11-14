import { useContext } from 'react';
import { useParams } from 'react-router-dom';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import { AuthContext } from '../context/AuthContext';

export default function DetalleOrden() {
    const { user } = useContext(AuthContext);
    const { id, ordenId } = useParams();

    if (!user) {
        return <div className="text-center mt-5">No autorizado</div>;
    }

    return (
        <div className="d-flex flex-column min-vh-100">
            {user.tipo === 'Proveedor' ? (
                <NavbarProveedor user={user} />
            ) : (
                <NavbarCliente user={user} />
            )}
            <div className="bg-primary text-white py-2 text-center">
                <h2 className="h5 mb-0">Detalle de Orden</h2>
            </div>
            <main className="flex-grow-1">
                <section className="container my-5">
                    <h1>Detalle de Orden #{ordenId}</h1>
                    <div className="alert alert-info">
                        Cargando información de la orden...
                    </div>
                </section>
            </main>
        </div>
    );
}
