# ALIMOP

ALIMOP es una plataforma web (Marketplace) orientada a la gestión y comercialización de alimentos. Conecta a **Proveedores** (que publican su inventario, gestionan ofertas y administran sus ventas) con **Clientes** (que pueden explorar el catálogo, realizar compras y hacer seguimiento de sus pedidos).

## 🚀 Características Principales

### Para Proveedores
- **Panel de Control (Dashboard):** Visualización de ingresos, productos activos y órdenes pendientes.
- **Gestión de Inventario:** Creación, edición y eliminación de productos (alimentos) con clasificaciones detalladas (Clase, Nivel, Manipulación, Conservación).
- **Control de Órdenes:** Seguimiento de pedidos recibidos y cambio de estado (Pendiente, En proceso, Entregado).
- **Subida de Imágenes:** Integración con ImageKit para almacenar las fotos reales de los productos.

### Para Clientes
- **Catálogo de Alimentos:** Exploración de productos disponibles por categoría.
- **Carrito de Compras:** Selección de múltiples productos con cálculo automático de subtotales.
- **Checkout:** Pasarela de pago simulada/registro de órdenes con especificación de método de pago y dirección de envío.
- **Historial de Pedidos:** Seguimiento a las compras realizadas.

## 🛠️ Stack Tecnológico

**Frontend:**
- [React](https://reactjs.org/) (Framework principal)
- [React Router DOM](https://reactrouter.com/) (Navegación)
- [React Bootstrap](https://react-bootstrap.github.io/) (Maquetado y UI)
- [Axios](https://axios-http.com/) / Fetch API (Peticiones HTTP)

**Backend:**
- [Node.js](https://nodejs.org/) & [Express](https://expressjs.com/) (Servidor)
- [PostgreSQL](https://www.postgresql.org/) (Base de datos relacional)
- [pg](https://node-postgres.com/) (Cliente de Postgres para Node)
- [JSON Web Tokens (JWT)](https://jwt.io/) (Autenticación y autorización)
- [Bcrypt](https://www.npmjs.com/package/bcrypt) (Encriptación de contraseñas)
- [Multer](https://www.npmjs.com/package/multer) & [ImageKit](https://imagekit.io/) (Manejo de archivos e imágenes)

## 📦 Instalación y Configuración Local

### Prerrequisitos
- Node.js (v18 o superior recomendado)
- PostgreSQL (v18 o superior)
- Cuenta en ImageKit (opcional, para imágenes)

### 1. Clonar el Repositorio
```bash
git clone https://github.com/tu-usuario/proyecto-alimop.git
cd proyecto-alimop
```

### 2. Configuración del Backend
```bash
cd backend
npm install
```
Crea un archivo `.env` en la carpeta `backend` basado en las siguientes variables:
```env
PORT=8080
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_password
DB_NAME=alimop
JWT_SECRET=tu_secreto_jwt
IMAGEKIT_PUBLIC_KEY=public_key...
IMAGEKIT_PRIVATE_KEY=private_key...
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/tu_usuario
```
Inicia el servidor backend:
```bash
npm run dev
```

### 3. Configuración del Frontend
En una nueva terminal:
```bash
cd frontend
npm install
npm run dev
```
La aplicación web estará disponible típicamente en `http://localhost:5173` (Vite) o `http://localhost:3000` (CRA).

## 📄 Licencia
Este proyecto es de uso privado / académico. Todos los derechos reservados.
