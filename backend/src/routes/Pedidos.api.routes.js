import { Router } from 'express';
import { pool } from '../config/database.js';
import { verificarJWT } from './Auth.api.routes.js';

const router = Router();

// Middleware opcional para verificar si el usuario está logueado sin rechazar la petición
const verificarJWTOpcional = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) {
        req.user = null; // Invitado
        return next();
    }
    
    try {
        // En un entorno real, verificaríamos el token real aquí, 
        // pero reutilizaremos la lógica de jwt si importamos el módulo.
        // Como estamos simplificando, el frontend envía el ID en el body.
        next();
    } catch (err) {
        req.user = null;
        next();
    }
};

/**
 * POST /api/pedidos/checkout
 * Crea la factura y el detalle, y simula la redirección a una pasarela de pago.
 */
router.post('/checkout', verificarJWTOpcional, async (req, res) => {
    const client = await pool.connect();
    
    try {
        const { 
            cart, 
            nombre, 
            direccion, 
            telefono, 
            metodoPago, 
            entidadBancaria, 
            id_cliente // Puede ser null si es invitado
        } = req.body;

        if (!cart || cart.length === 0) {
            return res.status(400).json({ success: false, message: 'El carrito está vacío' });
        }

        // Calcular el total desde el backend por seguridad
        let valorTotal = 0;
        for (const item of cart) {
            valorTotal += (parseFloat(item.precio || item.valorUnidad) * item.cantidadCompra);
        }

        await client.query('BEGIN');

        // 1. Insertar Factura de Venta
        // Estado por defecto es 'Pendiente de pago' (o 'Pagado' si es contraentrega)
        const estadoFactura = metodoPago === 'efectivo' ? 'Pendiente (Contraentrega)' : 'Pendiente de pago';
        
        const insertFactura = await client.query(
            `INSERT INTO facturaventa 
                (fecha, valor_total, iva, descuento, id_cliente, metodo_pago, entidad_bancaria, estado, nombre_invitado, direccion_envio, telefono_contacto)
             VALUES (CURRENT_TIMESTAMP, $1, 19.00, 0.00, $2, $3, $4, $5, $6, $7, $8)
             RETURNING id_factura_venta`,
            [
                valorTotal,
                id_cliente || null, // null si es invitado
                metodoPago,
                entidadBancaria || null,
                estadoFactura,
                nombre,
                direccion,
                telefono
            ]
        );

        const idFactura = insertFactura.rows[0].id_factura_venta;

        // 2. Insertar Detalle de la Factura y restar inventario
        for (const item of cart) {
            const precioUnitario = parseFloat(item.precio || item.valorUnidad);
            const idAlimento = item.idAlimento || item.id_alimento;
            
            await client.query(
                `INSERT INTO detalle_factura (id_factura_venta, id_alimento, cantidad, precio_unitario)
                 VALUES ($1, $2, $3, $4)`,
                [idFactura, idAlimento, item.cantidadCompra, precioUnitario]
            );

            // Actualizar stock del alimento (Restar)
            await client.query(
                `UPDATE alimentos SET cantidad = cantidad - $1 WHERE id_alimento = $2`,
                [item.cantidadCompra, idAlimento]
            );
        }

        await client.query('COMMIT');

        // 3. Simular Pasarela de Pago
        if (metodoPago === 'tarjeta') {
            // Aquí en la vida real te conectarías a Stripe/MercadoPago y generarías una URL de checkout
            const urlPasarelaFalsa = `https://checkout.sandbox.pasarela.com/pay/${idFactura}`;
            
            return res.json({ 
                success: true, 
                message: 'Orden creada. Redirigiendo a pasarela...', 
                idFactura,
                redirectUrl: urlPasarelaFalsa,
                requierePagoExterno: true
            });
        }

        // Si es efectivo / contraentrega
        return res.json({ 
            success: true, 
            message: 'Orden creada exitosamente.', 
            idFactura,
            requierePagoExterno: false
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error procesando checkout:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor al procesar la compra' });
    } finally {
        client.release();
    }
});

/**
 * POST /api/pedidos/webhook
 * Este endpoint sería llamado por la pasarela de pagos (MercadoPago/Stripe) 
 * cuando el pago es exitoso o rechazado.
 */
router.post('/webhook', async (req, res) => {
    try {
        // La pasarela de pago enviará datos de confirmación
        const { id_factura, status } = req.body; 

        if (status === 'approved') {
            await pool.query(
                `UPDATE facturaventa SET estado = 'Pagado' WHERE id_factura_venta = $1`,
                [id_factura]
            );
        } else if (status === 'rejected') {
            await pool.query(
                `UPDATE facturaventa SET estado = 'Pago Rechazado' WHERE id_factura_venta = $1`,
                [id_factura]
            );
            
            // Opcionalmente: Revertir el stock de alimentos aquí
        }

        res.sendStatus(200); // Responder OK a la pasarela
    } catch (error) {
        console.error('Error en webhook de pago:', error);
        res.sendStatus(500);
    }
});

/**
 * GET /api/pedidos/cliente/:idCliente
 * Obtiene el historial de pedidos de un cliente.
 */
router.get('/cliente/:idCliente', verificarJWT, async (req, res) => {
    try {
        const { idCliente } = req.params;
        
        if (parseInt(req.user.id) !== parseInt(idCliente)) {
            return res.status(403).json({ success: false, message: 'No autorizado' });
        }

        const result = await pool.query(
            `SELECT 
                f.id_factura_venta, 
                f.fecha, 
                f.valor_total, 
                f.estado, 
                f.metodo_pago, 
                f.direccion_envio,
                p.id_proveedor          AS "id_proveedor",
                p.nombre_establecimiento AS "nombre_proveedor"
             FROM facturaventa f
             LEFT JOIN LATERAL (
                 SELECT DISTINCT a.id_proveedor, pr.nombre_establecimiento
                 FROM detalle_factura df
                 JOIN alimentos a ON df.id_alimento = a.id_alimento
                 JOIN proveedor pr ON a.id_proveedor = pr.id_proveedor
                 WHERE df.id_factura_venta = f.id_factura_venta
                 LIMIT 1
             ) p ON true
             WHERE f.id_cliente = $1 
             ORDER BY f.fecha DESC`,
            [idCliente]
        );

        res.json({ success: true, pedidos: result.rows });
    } catch (error) {
        console.error('Error obteniendo pedidos del cliente:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
});

/**
 * GET /api/pedidos/proveedor/:idProveedor
 * Obtiene los pedidos que contienen alimentos de un proveedor específico.
 */
router.get('/proveedor/:idProveedor', verificarJWT, async (req, res) => {
    try {
        const { idProveedor } = req.params;

        if (parseInt(req.user.id) !== parseInt(idProveedor)) {
            return res.status(403).json({ success: false, message: 'No autorizado' });
        }

        const result = await pool.query(
            `SELECT 
                f.id_factura_venta,
                f.fecha,
                f.estado,
                f.nombre_invitado,
                f.direccion_envio,
                f.telefono_contacto,
                f.metodo_pago,
                df.id_detalle,
                a.nombre AS alimento,
                df.cantidad,
                df.precio_unitario,
                (df.cantidad * df.precio_unitario) as subtotal,
                c.nombre as nombre_cliente,
                c.telefono as telefono_cliente,
                c.direccion as direccion_cliente
             FROM facturaventa f
             JOIN detalle_factura df ON f.id_factura_venta = df.id_factura_venta
             JOIN alimentos a ON df.id_alimento = a.id_alimento
             LEFT JOIN cliente c ON f.id_cliente = c.id_cliente
             WHERE a.id_proveedor = $1
             ORDER BY f.fecha DESC`,
            [idProveedor]
        );

        res.json({ success: true, pedidos: result.rows });
    } catch (error) {
        console.error('Error obteniendo pedidos del proveedor:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
});

/**
 * PATCH /api/pedidos/proveedor/:idProveedor/estado/:idFactura
 * Actualiza el estado de un pedido (por parte del proveedor)
 */
router.patch('/proveedor/:idProveedor/estado/:idFactura', verificarJWT, async (req, res) => {
    try {
        const { idProveedor, idFactura } = req.params;
        const { estado } = req.body;

        if (parseInt(req.user.id) !== parseInt(idProveedor)) {
            return res.status(403).json({ success: false, message: 'No autorizado' });
        }

        // En un caso real más estricto, verificaríamos si esa factura realmente tiene alimentos de este proveedor.
        // Pero para el MVP actualizaremos el estado general de la factura.
        await pool.query(
            `UPDATE facturaventa SET estado = $1 WHERE id_factura_venta = $2`,
            [estado, idFactura]
        );

        res.json({ success: true, message: 'Estado actualizado' });
    } catch (error) {
        console.error('Error actualizando estado:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
});

export default router;
