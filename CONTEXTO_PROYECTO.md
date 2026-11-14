# CONTEXTO COMPLETO DEL PROYECTO: ALIMOP

> **Nota para IAs y Agentes:** Lee este archivo completamente antes de proponer cambios, reescribir lógica o diseñar componentes. Este documento sirve como la fuente de la verdad para la arquitectura, el esquema de la base de datos y las reglas del sistema de ALIMOP.

## 1. Naturaleza del Proyecto
**ALIMOP** es una aplicación web full-stack tipo Marketplace. Su función es conectar a dos tipos de usuarios:
1. **Proveedores:** Empresas o personas que venden alimentos. Tienen un panel de control, publican inventario, administran órdenes y despachan pedidos.
2. **Clientes:** Usuarios que compran alimentos. Exploran el catálogo, agregan al carrito, hacen "checkout" y hacen seguimiento de sus compras.

## 2. Stack Tecnológico
*   **Frontend:** React, React Router DOM v6, React Bootstrap (para la estructura UI modular y responsiva), CSS nativo para detalles específicos.
*   **Backend:** Node.js, Express, middleware de multer (procesamiento de form-data).
*   **Base de Datos:** PostgreSQL 18. Motor de base de datos relacional puro conectado vía el paquete `pg`.
*   **Autenticación:** JWT (JSON Web Tokens). Las contraseñas se hashean con `bcrypt`.
*   **Almacenamiento de Imágenes:** Las imágenes se reciben en memoria usando `multer.memoryStorage()` y se envían a la nube mediante la API de **ImageKit**. Si ImageKit falla (DNS, red), el backend está preparado para ignorar la subida y guardar el producto con `imagen_url = null`.

## 3. Esquema de Base de Datos (`alimop`)

El sistema relacional consta de las siguientes tablas y reglas estrictas:

### Enums
*   `tipo_alimento_enum`: Los únicos valores permitidos son: `Proteina`, `Verdura`, `Fruta`, `Grano`, `Enlatado`, `Lacteo`, `Bebida`, `Otros`. (Cualquier intento de insertar otro valor como "Carnes" arrojará el error `22P02`).

### Tablas Principales
1. **cliente**
   - `id_cliente` (SERIAL, PK)
   - `nombre_usuario` (VARCHAR)
   - `correo` (VARCHAR, UNIQUE)
   - `contrasena` (VARCHAR, Bcrypt Hash)

2. **proveedor**
   - `id_proveedor` (SERIAL, PK)
   - `nombre_proveedor` (VARCHAR)
   - `correo` (VARCHAR, UNIQUE)
   - `contrasena` (VARCHAR, Bcrypt Hash)
   - `nombre_establecimiento` (VARCHAR)

3. **alimentos** (Inventario publicado por los proveedores)
   - `id_alimento` (SERIAL, PK)
   - `nombre` (VARCHAR)
   - `tipo_alimento` (ENUM `tipo_alimento_enum`)
   - `valor_unidad` (NUMERIC/DECIMAL)
   - `cantidad` (INTEGER, stock disponible)
   - `fecha_produccion` (DATE)
   - `fecha_vencimiento` (DATE)
   - `id_proveedor` (INT, FK -> proveedor.id_proveedor)
   - `clase` (VARCHAR: Premium, Estándar, Económica)
   - `nivel` (VARCHAR: Nivel 1, Nivel 2, Nivel 3)
   - `manipulacion` (VARCHAR: Frío, Temperatura Ambiente, Congelado)
   - `conservacion` (VARCHAR: Refrigeración, Congelación, A Granel)
   - `imagen_url` (TEXT, Nullable, URL generada por ImageKit)

4. **facturaventa** (Órdenes de Compra)
   - `id_factura_venta` (SERIAL, PK)
   - `fecha` (TIMESTAMP, default NOW)
   - `valor_total` (NUMERIC)
   - `id_cliente` (INT, FK -> cliente.id_cliente, Nullable por si hay compras anónimas/invitados)
   - `metodo_pago` (VARCHAR)
   - `entidad_bancaria` (VARCHAR)
   - `estado` (VARCHAR: 'Pendiente', 'En proceso', 'Entregado')
   - `nombre_invitado` (VARCHAR)
   - `direccion_envio` (VARCHAR)
   - `telefono_contacto` (VARCHAR)

5. **detalle_factura** (Productos comprados por cada factura)
   - `id_detalle` (SERIAL, PK)
   - `cantidad` (INTEGER)
   - `precio_unitario` (NUMERIC)
   - `subtotal` (NUMERIC)
   - `id_factura_venta` (INT, FK -> facturaventa.id_factura_venta)
   - `id_alimento` (INT, FK -> alimentos.id_alimento)

## 4. Estructura de Autenticación
1. **Inicio de Sesión:** `POST /api/auth/login`. Dependiendo de en qué tabla esté el correo, retorna: `{ token, user: { id, nombre, correo, tipo: 'Cliente' | 'Proveedor' } }`.
2. **Contexto de React:** La aplicación está envuelta en un `AuthContext` (en `frontend/src/context/AuthContext.jsx`). Para acceder al usuario, usa:
   ```jsx
   import { useContext } from 'react';
   import { AuthContext } from '../context/AuthContext';
   const { user, login, logout } = useContext(AuthContext);
   ```
3. **Protección de Rutas (Backend):** Los endpoints protegidos usan el middleware `verificarJWT`. En las peticiones, se envía el token en la cabecera `Authorization: Bearer <token>`.

## 5. Arquitectura del Frontend y Reglas UI
*   **Enrutamiento:** Se usa `react-router-dom`. El layout cambia drásticamente dependiendo del `user.tipo`.
*   **Estilos y Maquetación:** 
    *   No diseñes CSS desde cero si React Bootstrap ya tiene un componente. Usa `Container`, `Row`, `Col`, `Card`, y clases utilitarias (`mb-3`, `d-flex`, `text-center`).
    *   **Colores Core:** Azul primario `#3b5bdb` (en botones y banners), Gris oscuro `#2c3e50` para tipografía/títulos, fondos gris claro `#f5f7fa`.
    *   **UX/UI Standard:** Usa bordes redondeados (`rounded-3` o `rounded-4`) y sombras suaves (`shadow-sm`) en las tarjetas. Los tooltips e íconos flotantes se manejan con posicionamiento absoluto (`position-absolute`) o `react-bootstrap` overlays para evitar romper la distribución grid.
*   **Componentes Clave Recientes:**
    *   `PanelControl.jsx`: El dashboard del proveedor. Hace peticiones concurrentes a la API para obtener productos activos y sumar los ingresos del mes.
    *   `AgregarProducto.jsx`: Formulario con `FormData` para enviar imágenes y datos, alineado 1 a 1 con el esquema y ENUMs de Postgres.

## 6. Manejo de Errores Comunes
*   **ImageKit ENOTFOUND:** Si falla la carga de imagen por red, el try-catch en `apiAlimentos.js` previene el colapso del servidor, lanza un warning de consola y guarda el alimento como `null`. No remuevas este Try-Catch.
*   **Cierre de Etiquetas:** Al manipular formularios grandes en React, cuida no deformar los HTML Tags (ej. `<select>`).
*   **Test Unitarios / E2E:** En caso de usar Jest/Supertest en el backend, el app NO debe hacer `app.listen` automáticamente al importar `app.js`. Usa `if (process.env.NODE_ENV !== 'test')`.

---
*Este documento permite a cualquier IA o desarrollador comprender el estado y las reglas del arte del proyecto en segundos. Actualizar tras cada hito importante.*
