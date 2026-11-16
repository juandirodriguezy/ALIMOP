import { useContext } from 'react';
import { Link } from 'react-router-dom';
import NavbarCliente from '../components/Navbar/NavbarCliente';
import NavbarProveedor from '../components/Navbar/NavbarProveedor';
import NavbarPublico from '../components/Navbar/NavbarPublico';
import { AuthContext } from '../context/AuthContext';

export default function Inicio() {
    const { user, isLoggedIn } = useContext(AuthContext);

    return (
        <div className="d-flex flex-column min-vh-100">
            {!isLoggedIn ? (
                <NavbarPublico />
            ) : user?.tipo === 'Proveedor' ? (
                <NavbarProveedor user={user} />
            ) : (
                <NavbarCliente user={user} />
            )}
            
            <div className="bg-primary text-white py-2 text-center">
                <h2 className="h5 mb-0">¡Ayúdanos a reducir la pérdida de alimentos!</h2>
            </div>

            <main className="flex-grow-1">
                {/* Promociones */}
                <section className="container my-5">
                    <h2 className="text-center mb-4">Súper promociones</h2>
                    <div className="row g-4">
                        <div className="col-md-4">
                            <img src="/img/Promociones/Promocion1.JPG" alt="Promocion1" className="img-fluid rounded" />
                        </div>
                        <div className="col-md-4">
                            <img src="/img/Promociones/Promocion2.JPG" alt="Promocion2" className="img-fluid rounded" />
                        </div>
                        <div className="col-md-4">
                            <img src="/img/Promociones/Promocion3.JPG" alt="Promocion3" className="img-fluid rounded" />
                        </div>
                    </div>
                </section>

                {/* Separador */}
                <div className="border-top my-5"></div>

                {/* Productos recomendados */}
                <section className="container my-5">
                    <h2 className="text-center mb-4">Productos recomendados</h2>
                    <div className="text-center">
                        <img src="/img/Recomendados/todos1.jpg" alt="Recomendados" className="img-fluid rounded" />
                    </div>
                </section>

                {/* Separador */}
                <div className="border-top my-5"></div>

                {/* Categorías */}
                <section className="container my-5">
                    <h2 className="text-center mb-4">¿Necesitas algo?</h2>
                    <div className="row g-4 text-center">
                        <div className="col-6 col-md-3">
                            <img src="/img/IconosBase/frutas2.JPG" alt="IconoFrutas" className="img-fluid rounded" />
                        </div>
                        <div className="col-6 col-md-3">
                            <img src="/img/IconosBase/Verduras2.JPG" alt="IconoVerduras" className="img-fluid rounded" />
                        </div>
                        <div className="col-6 col-md-3">
                            <img src="/img/IconosBase/carnicerias1.JPG" alt="IconoCarnes" className="img-fluid rounded" />
                        </div>
                        <div className="col-6 col-md-3">
                            <img src="/img/IconosBase/Lacteos1.JPG" alt="IconoLacteos" className="img-fluid rounded" />
                        </div>
                        <div className="col-6 col-md-3">
                            <img src="/img/IconosBase/hamburguesa.JPG" alt="IconoHambu" className="img-fluid rounded" />
                        </div>
                        <div className="col-6 col-md-3">
                            <img src="/img/IconosBase/Panaderia1.JPG" alt="IconoPanaderia" className="img-fluid rounded" />
                        </div>
                        <div className="col-6 col-md-3">
                            <Link to="/restaurantes">
                                <img src="/img/IconosBase/Restaurantes1.JPG" alt="IconoRestaurantes" className="img-fluid rounded" />
                            </Link>
                        </div>
                        <div className="col-6 col-md-3">
                            <img src="/img/IconosBase/Tienda2.JPG" alt="IconoTiendas" className="img-fluid rounded" />
                        </div>
                    </div>
                </section>
            </main>

            <footer className="bg-dark text-white text-center py-4">
                <h2 className="h5">TODOS LOS DERECHOS RESERVADOS</h2>
                <p className="small mb-0">ALIMOP.com S.A.S. NIT 1463718-8. Calle 85 #45-49 Piso 5, Bogotá, Colombia</p>
            </footer>
        </div>
    );
}
