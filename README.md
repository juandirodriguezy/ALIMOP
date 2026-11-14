# 🥗 ALIMOP - Plataforma Marketplace de Alimentos

<div align="center">

![ALIMOP Logo](frontend/public/img/Logo/Logo.png)

**Plataforma web integral para la comercialización, gestión de inventario y optimización de la cadena de suministro de alimentos.**

[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.x-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![JWT](https://img.shields.io/badge/JWT-Secure-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![ImageKit](https://img.shields.io/badge/ImageKit-CDN-0052CC?style=for-the-badge&logo=imagekit&logoColor=white)](https://imagekit.io/)

</div>

---

## 📌 Tabla de Contenidos
- [Acerca del Proyecto](#-acerca-del-proyecto)
- [Funcionalidades Principales](#-funcionalidades-principales)
  - [Módulo de Clientes](#-módulo-de-clientes)
  - [Módulo de Proveedores](#-módulo-de-proveedores)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación y Configuración](#-instalación-y-configuración)
  - [1. Clonar el repositorio](#1-clonar-el-repositorio)
  - [2. Base de Datos (PostgreSQL)](#2-base-de-datos-postgresql)
  - [3. Configuración del Backend](#3-configuración-del-backend)
  - [4. Configuración del Frontend](#4-configuración-del-frontend)
- [Rutas de la API (Endpoints)](#-rutas-de-la-api-endpoints)
- [Seguridad y Buenas Prácticas](#-seguridad-y-buenas-prácticas)
- [Autores](#-autores)

---

## 📖 Acerca del Proyecto

**ALIMOP** es una solución web full-stack diseñada para conectar de forma directa y transparente a **Proveedores de alimentos** (restaurantes, productores agrícolas, panaderías, carnicerías y distribuidores) con **Clientes finales**.

El sistema no solo facilita el intercambio comercial, sino que promueve estándares de calidad al permitir clasificar técnicamente cada producto alimenticio según su **nivel de procesamiento**, **tipo de conservación**, **manipulación higiénica** y **fechas de vencimiento**.

---

## ✨ Funcionalidades Principales

### 🛒 Módulo de Clientes
* **Exploración por Categorías:** Navegación dinámica entre carnicerías, lácteos, panadería, restaurantes, frutas y verduras.
* **Carrito de Compras Persistente:** Manejo de cantidades, validación de inventario y cálculo en tiempo real de subtotales y totales.
* **Checkout Flexible:** Registro de pedidos para usuarios autenticados e invitados, con selección de método de pago (Transferencia, Contra entrega, etc.) y dirección de envío.
* **Historial y Seguimiento de Órdenes:** Visualización de pedidos realizados y consulta del estado de entrega en tiempo real.

### 🏪 Módulo de Proveedores
* **Panel de Control (Dashboard):** Métricas operativas con resumen de ingresos acumulados, número de productos activos y órdenes pendientes.
* **Gestión de Inventario (CRUD):** Registro detallado de alimentos con especificación de precio, stock disponible, fechas de producción y caducidad.
* **Clasificación Técnica de Alimentos:** Asignación de parámetros de inocuidad y procesamiento (Clase, Nivel de transformación, Conservación y Manipulación) con guías interactivas (tooltips de ayuda).
* **Almacenamiento Multimedia en la Nube:** Subida de imágenes optimizadas a través de **ImageKit CDN** con fallback automático en caso de desconexión.
* **Gestión de Despachos:** Control de pedidos recibidos con capacidad de actualizar su estado (*Pendiente*, *En preparación*, *Entregado*).

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
|---|---|
| **Frontend** | React 18, Vite, React Router DOM 6, React Bootstrap 5, Axios, CSS3 Moderno |
| **Backend** | Node.js, Express.js (ES Modules), pg (Connection Pool), CORS, Dotenv |
| **Base de Datos** | PostgreSQL 18 (Relacional con claves foráneas e integridad referencial) |
| **Seguridad** | JSON Web Tokens (JWT) con expiración, Bcrypt (Hashed Salt passwords) |
| **Multimedia** | Multer (manejo de buffers en memoria) + ImageKit SDK (CDN de imágenes) |
| **Pruebas** | Jest + Supertest (Pruebas unitarias, de integración y end-to-end) |

---

## 📂 Estructura del Proyecto

```text
Proyecto-ALIMOP/
├── backend/                        # Servidor API REST
│   ├── src/
│   │   ├── config/                 # Conexión a Base de Datos e ImageKit
│   │   │   ├── database.js
│   │   │   └── imagekit.js
│   │   └── routes/                 # Controladores y rutas protegidas
│   │       ├── Auth.api.routes.js
│   │       ├── apiAlimentos.js
│   │       ├── Pedidos.api.routes.js
│   │       └── Usuarios.api.routes.js
│   ├── tests/                      # Suite de pruebas automatizadas (Jest)
│   ├── app.js                      # Punto de entrada Express
│   ├── .env.example                # Plantilla de variables de entorno
│   └── package.json
│
├── frontend/                       # Aplicación SPA en React (Vite)
│   ├── public/                     # Recursos estáticos e imágenes base
│   ├── src/
│   │   ├── components/             # Componentes modulares (Navbar, Auth, etc.)
│   │   ├── context/                # Estados globales (AuthContext, CartContext)
│   │   ├── pages/                  # Vistas de la aplicación
│   │   ├── services/               # Clientes HTTP y llamadas a la API
│   │   ├── styles/                 # Hojas de estilo personalizadas
│   │   ├── App.jsx                 # Enrutador principal
│   │   └── main.jsx
│   ├── .env.example                # Plantilla de configuración cliente
│   ├── vite.config.js
│   └── package.json
│
├── DB/                             # Scripts DDL/DML de PostgreSQL
│   ├── ALIMOP_PostgreSQL.sql
│   ├── ALIMOP_Datos_PostgreSQL.sql
│   └── ...
├── .gitignore                      # Exclusión global de git
└── README.md
```

---

## 📋 Requisitos Previos

Asegúrate de tener instalados los siguientes componentes en tu entorno de desarrollo:
* **Node.js** (v18.0.0 o superior)
* **npm** (v9.0.0 o superior)
* **PostgreSQL** (v14.0 o superior, probado en PostgreSQL 18)
* Cuenta gratuita en [ImageKit.io](https://imagekit.io/) (para carga de imágenes en la nube)

---

## 🚀 Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone https://github.com/juandirodriguezy/ALIMOP.git
cd ALIMOP
```

### 2. Base de Datos (PostgreSQL)
1. Abre tu gestor de base de datos preferido (pgAdmin, DBeaver o terminal psql).
2. Crea una nueva base de datos llamada `alimop`:
   ```sql
   CREATE DATABASE alimop;
   ```
3. Ejecuta los scripts ubicados en la carpeta `DB/` en este orden:
   - `DB/ALIMOP_PostgreSQL.sql` (Crea las tablas, relaciones y constraints).
   - `DB/ALIMOP_Datos_PostgreSQL.sql` (Carga opcional de datos de prueba).

---

### 3. Configuración del Backend

1. Ingresa a la carpeta `backend`:
   ```bash
   cd backend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Crea tu archivo de entorno a partir de la plantilla:
   ```bash
   cp .env.example .env
   ```
4. Abre `.env` y coloca tus credenciales locales:
   ```env
   PORT=8080
   CORS_ORIGIN=http://localhost:3000

   # Credenciales PostgreSQL
   DB_HOST=localhost
   DB_USER=postgres
   DB_PASSWORD=tu_contraseña_aqui
   DB_DATABASE=alimop
   DB_PORT=5432

   # Seguridad JWT
   JWT_SECRET=tu_secreto_para_firmar_tokens

   # Credenciales ImageKit (Developer Options en ImageKit.io)
   IMAGEKIT_PUBLIC_KEY=public_...
   IMAGEKIT_PRIVATE_KEY=private_...
   IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/tu_usuario
   ```
5. Inicia el servidor backend en modo desarrollo:
   ```bash
   npm run dev
   ```
   *El servidor correrá en `http://localhost:8080`.*

---

### 4. Configuración del Frontend

1. En una nueva terminal, ingresa a la carpeta `frontend`:
   ```bash
   cd frontend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura el archivo de entorno del cliente:
   ```bash
   cp .env.example .env
   ```
   *(Verifica que `VITE_API_URL` apunte a `http://localhost:8080`)*
4. Inicia la aplicación en modo desarrollo:
   ```bash
   npm run dev
   ```
   *Abre en tu navegador la URL indicada (usualmente `http://localhost:5173`).*

---

## 📡 Rutas de la API (Endpoints)

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| `POST` | `/api/auth/login` | Autenticación de usuario (retorna JWT) | Público |
| `POST` | `/api/auth/registro-cliente` | Registro de nuevos clientes | Público |
| `POST` | `/api/auth/registro-proveedor` | Registro de nuevos proveedores | Público |
| `GET` | `/api/alimentos` | Listado completo de alimentos disponibles | Público |
| `GET` | `/api/alimentos/proveedor` | Alimentos publicados por el proveedor en sesión | Proveedor (JWT) |
| `POST` | `/api/alimentos` | Creación de producto con subida de imagen | Proveedor (JWT) |
| `PUT` | `/api/alimentos/:id` | Actualización de alimento | Proveedor (JWT) |
| `DELETE` | `/api/alimentos/:id` | Eliminación de alimento | Proveedor (JWT) |
| `POST` | `/api/pedidos` | Registro de nueva compra / orden | Público / Cliente |
| `GET` | `/api/pedidos/proveedor` | Listado de pedidos recibidos por el proveedor | Proveedor (JWT) |
| `PUT` | `/api/pedidos/:id/estado` | Cambio de estado de un pedido | Proveedor (JWT) |

---

## 🔒 Seguridad y Buenas Prácticas

* **Variables de entorno protegidas:** Las credenciales y claves privadas se gestionan exclusivamente vía `.env` y se encuentran estrictamente ignoradas por `.gitignore`.
* **Protección contra Inyecciones SQL:** Todas las consultas en el backend utilizan sentencias parametrizadas a través del connection pool de `pg`.
* **Cifrado de contraseñas:** Uso de `bcrypt` con generación de sal aleatoria antes de almacenar credenciales en la base de datos.
* **Tolerancia a fallos:** Escudos `try/catch` en endpoints de subida para evitar que caídas de red externas interrumpan la persistencia de productos.

---

## 👥 Autores

Desarrollado por **Juan Rodríguez** ([@juandirodriguezy](https://github.com/juandirodriguezy)).
Proyecto académico / profesional de desarrollo de software.
