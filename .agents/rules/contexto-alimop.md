---
description: >-
  Memoria central y contexto de la arquitectura del Proyecto ALIMOP. Contiene
  información crítica sobre la base de datos, el stack tecnológico y las reglas de diseño.
trigger: always_on
---

# Contexto Global - Proyecto ALIMOP

Al trabajar en este proyecto, DEBES tener en cuenta la siguiente información sin necesidad de volver a inspeccionar el código base completo.

## Stack Tecnológico
- **Frontend**: React (creado con Vite o Create React App), React Router DOM, React Bootstrap.
- **Backend**: Node.js, Express, `pg` (PostgreSQL), `bcrypt`, `jsonwebtoken`, `multer` (para subida de imágenes locales o a ImageKit).
- **Base de Datos**: PostgreSQL 18 (Base de datos: `alimop`).

## Autenticación (JWT)
- Las rutas del backend están protegidas usando un middleware (`verificarJWT`).
- La ruta para iniciar sesión es `POST /api/auth/login`, la cual devuelve un objeto JSON con `{ token, user }`.
- En el Frontend, el estado global se maneja con `AuthContext.jsx`. El usuario actual se obtiene destrcturando `const { user } = useContext(AuthContext);`. El token se almacena en `localStorage`.
- Los roles (tipos de usuario) son: `'Cliente'` y `'Proveedor'`. Dependiendo del rol, las vistas se renderizan de manera diferente.

## Estructura de Base de Datos Principal
- **cliente**: `id_cliente` (PK), `nombre_usuario`, `correo`, `contrasena`.
- **proveedor**: `id_proveedor` (PK), `nombre_proveedor`, `correo`, `contrasena`, `nombre_establecimiento`.
- **alimentos**: `id_alimento` (PK), `nombre`, `tipo_alimento`, `valor_unidad`, `cantidad`, `fecha_produccion`, `fecha_vencimiento`, `id_proveedor` (FK), `clase`, `nivel`, `manipulacion`, `conservacion`, `imagen_url`.
- **facturaventa**: `id_factura_venta` (PK), `fecha`, `valor_total`, `id_cliente` (FK - Nullable), `metodo_pago`, `entidad_bancaria`, `estado`, `nombre_invitado`, `direccion_envio`, `telefono_contacto`.
- **detalle_factura**: `id_detalle` (PK), `cantidad`, `precio_unitario`, `subtotal`, `id_factura_venta` (FK), `id_alimento` (FK).

## Reglas de Diseño UI (Frontend)
- Utiliza **React Bootstrap** para el maquetado (Container, Row, Col, Card, Form, Button).
- **Paleta de Colores Principal**: Azul vibrante (`#3b5bdb`), Gris oscuro (`#2c3e50`) para encabezados, y fondos claros (`#f5f7fa`).
- Al diseñar listas o paneles, prefiere el uso de `Card` con sombras suaves (`shadow-sm`) y bordes redondeados (`rounded-4`).
- Utiliza emojis como fallback visual cuando no haya íconos disponibles (ej: 🍽️ para alimentos sin foto).
