# ALIMOP - Frontend React

Frontend de la plataforma ALIMOP construido con React, React Router, y Bootstrap 5.

## Estructura del Proyecto

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar/
│   │   │   ├── NavbarPublico.jsx      # Navbar para usuarios no autenticados
│   │   │   ├── NavbarCliente.jsx      # Navbar para clientes
│   │   │   ├── NavbarProveedor.jsx    # Navbar para proveedores
│   │   │   └── Navbar.css
│   │   └── Auth/
│   │       ├── Login.jsx               # Página de inicio de sesión
│   │       ├── RegistroCliente.jsx    # Registro de clientes
│   │       └── RegistroProveedor.jsx  # Registro de proveedores
│   ├── pages/
│   │   ├── Home.jsx                    # Página principal
│   │   ├── Inicio.jsx                  # Panel de inicio (después del login)
│   │   ├── PerfilCliente.jsx          # Perfil de cliente
│   │   └── PerfilProveedor.jsx        # Perfil de proveedor
│   ├── context/
│   │   └── AuthContext.jsx             # Contexto de autenticación con JWT
│   ├── services/
│   │   └── api.js                      # Configuración de axios y interceptores
│   ├── styles/
│   │   └── global.css                  # Estilos globales
│   ├── App.jsx                         # Componente principal con rutas
│   ├── main.jsx                        # Punto de entrada
├── index.html
├── package.json
├── vite.config.js
└── .env
```

## Instalación

### 1. Instalar dependencias

```bash
cd frontend
npm install
```

### 2. Configurar variables de entorno

Edita `.env`:
```
VITE_API_URL=http://localhost:8080
VITE_APP_NAME=ALIMOP
```

### 3. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## Scripts disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Visualiza la versión de producción localmente

## Características

### Autenticación
- Login con email y contraseña
- Registro de Clientes
- Registro de Proveedores
- JWT tokens para sesiones
- Protección de rutas

### Usuarios
- **Cliente**: Acceso a productos, búsqueda, carrito
- **Proveedor**: Panel de control, gestión de productos y establecimientos

### Componentes principales
- Navbar adaptable según tipo de usuario
- Formularios de autenticación con validación
- Perfiles de usuario (cliente y proveedor)
- Gestión de sesiones con AuthContext

## Integración con Backend

El frontend se conecta con el backend Express en `http://localhost:8080`

### Endpoints requeridos:

**Autenticación:**
- `POST /auth/login` - Iniciar sesión
- `POST /auth/registroCliente` - Registrar cliente
- `POST /auth/registroProveedor` - Registrar proveedor
- `GET /auth/verify` - Verificar token

**Usuarios:**
- `GET /perfil/:id` - Obtener perfil de cliente
- `POST /perfil/:id/actualizar` - Actualizar perfil de cliente
- `GET /perfilProveedor/:id` - Obtener perfil de proveedor
- `POST /perfilProveedor/:id/actualizar` - Actualizar perfil de proveedor

## Temas de color

- **Login**: Purple (#667eea)
- **Cliente**: Blue (#3b5bdb)
- **Proveedor**: Green (#28a745)

## Tecnologías

- React 18.2
- React Router 6.20
- Bootstrap 5.3.2
- Axios 1.6
- Vite 5.0

## Estado de la migración

✅ Estructura React creada
✅ Componentes de UI basados en diseño anterior
✅ Contexto de autenticación con JWT
✅ Sistema de rutas protegidas
⚠️ Endpoints del backend deben actualizarse a JSON/JWT
⚠️ API interceptors para manejo de errores

## Próximos pasos

1. Convertir endpoints del backend a REST API (JSON)
2. Implementar JWT en el backend
3. Crear componentes adicionales (productos, carrito)
4. Implementar búsqueda de productos
5. Testing con Jest/Vitest
