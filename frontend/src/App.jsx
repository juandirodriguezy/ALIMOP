import { useContext } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

// Pages
import Login from './components/Auth/Login';
import RegistroCliente from './components/Auth/RegistroCliente';
import RegistroProveedor from './components/Auth/RegistroProveedor';
import AgregarProducto from './pages/AgregarProducto';
import CrearOferta from './pages/CrearOferta';
import DetalleOrden from './pages/DetalleOrden';
import DetalleProveedor from './pages/DetalleProveedor';
import Inicio from './pages/Inicio';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import Busqueda from './pages/Busqueda';
import Mensajes from './pages/Mensajes';
import MisIngresos from './pages/MisIngresos';
import MisOrdenes from './pages/MisOrdenes';
import MisProductos from './pages/MisProductos';
import MisResenas from './pages/MisResenas';
import Notificaciones from './pages/Notificaciones';
import PanelControl from './pages/PanelControl';
import PerfilCliente from './pages/PerfilCliente';
import PerfilProveedor from './pages/PerfilProveedor';
import Reabastecer from './pages/Reabastecer';
import Restaurantes from './pages/Restaurantes';

// Protected Route Component
export function ProtectedRoute({ children, requiredRole }) {
    const { isLoggedIn, user, loading } = useContext(AuthContext);

    if (loading) {
        return <div className="d-flex justify-content-center align-items-center min-vh-100">Cargando...</div>;
    }

    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && user?.tipo !== requiredRole) {
        return <Navigate to="/inicio" replace />;
    }

    return children;
}

// Redirección de compatibilidad para la ruta anterior del proveedor
function RedirectToPanelControl() {
    const { id } = useParams();
    return <Navigate to={`/panel-control/${id}`} replace />;
}

function AppRoutes() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Inicio />} />
            <Route path="/inicio" element={<Inicio />} />
            <Route path="/inicio/:id" element={<Inicio />} />
            <Route path="/home" element={<Navigate to="/inicio" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registroCliente" element={<RegistroCliente />} />
            <Route path="/registroProveedor" element={<RegistroProveedor />} />
            <Route path="/Restaurantes" element={<Restaurantes />} />
            <Route path="/restaurantes" element={<Restaurantes />} />
            <Route path="/detalleProveedor/:id" element={<DetalleProveedor />} />
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/busqueda" element={<Busqueda />} />

            {/* Protected Routes - Cliente */}
            <Route 
                path="/perfil/:id" 
                element={
                    <ProtectedRoute requiredRole="Cliente">
                        <PerfilCliente />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/misOrdenes/:id" 
                element={
                    <ProtectedRoute>
                        <MisOrdenes />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/detalleOrden/:id/:ordenId" 
                element={
                    <ProtectedRoute>
                        <DetalleOrden />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/mensajes/:id" 
                element={
                    <ProtectedRoute>
                        <Mensajes />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/notificaciones/:id" 
                element={
                    <ProtectedRoute>
                        <Notificaciones />
                    </ProtectedRoute>
                } 
            />

            {/* Protected Routes - Proveedor */}
            <Route 
                path="/panel-control/:id" 
                element={
                    <ProtectedRoute requiredRole="Proveedor">
                        <PanelControl />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/inicioProveedor/:id" 
                element={<RedirectToPanelControl />} 
            />

            <Route 
                path="/perfilProveedor/:id" 
                element={
                    <ProtectedRoute requiredRole="Proveedor">
                        <PerfilProveedor />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/misProductos/:id" 
                element={
                    <ProtectedRoute requiredRole="Proveedor">
                        <MisProductos />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/agregarProducto/:id" 
                element={
                    <ProtectedRoute requiredRole="Proveedor">
                        <AgregarProducto />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/crearOferta/:id" 
                element={
                    <ProtectedRoute requiredRole="Proveedor">
                        <CrearOferta />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/reabastecer/:id" 
                element={
                    <ProtectedRoute requiredRole="Proveedor">
                        <Reabastecer />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/misIngresos/:id"  
                element={
                    <ProtectedRoute requiredRole="Proveedor">
                        <MisIngresos />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/misResenas/:id" 
                element={
                    <ProtectedRoute requiredRole="Proveedor">
                        <MisResenas />
                    </ProtectedRoute>
                } 
            />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <ToastProvider>
                    <CartProvider>
                        <AppRoutes />
                    </CartProvider>
                </ToastProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}
