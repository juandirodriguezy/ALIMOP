import express from 'express';
import { pool } from '../config/database.js';
import { verificarJWT } from '../routes/Auth.api.routes.js';

const router = express.Router();

// ──────────────────────────────────────────────
// POST /api/resenas — Dejar una reseña (PRIVADO, solo Cliente)
// ──────────────────────────────────────────────
router.post('/', verificarJWT, async (req, res) => {
    try {
        if (req.user.tipo !== 'Cliente') {
            return res.status(403).json({ message: 'Solo los clientes pueden dejar reseñas' });
        }

        const { idProveedor, calificacion, comentario, idFacturaVenta } = req.body;

        if (!idProveedor || calificacion === undefined || calificacion === null) {
            return res.status(400).json({ message: 'El idProveedor y la calificación son obligatorios' });
        }

        const score = parseInt(calificacion);
        if (isNaN(score) || score < 1 || score > 5) {
            return res.status(400).json({ message: 'La calificación debe ser un número entero entre 1 y 5' });
        }

        // Verificar que el proveedor exista
        const provCheck = await pool.query(
            'SELECT id_proveedor FROM proveedor WHERE id_proveedor = $1',
            [idProveedor]
        );
        if (provCheck.rows.length === 0) {
            return res.status(404).json({ message: 'El proveedor especificado no existe' });
        }

        const insertResult = await pool.query(
            `INSERT INTO resenas (id_cliente, id_proveedor, id_factura_venta, calificacion, comentario)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING 
                id_resena        AS "idResena",
                id_cliente       AS "idCliente",
                id_proveedor     AS "idProveedor",
                id_factura_venta AS "idFacturaVenta",
                calificacion,
                comentario,
                created_at       AS "createdAt"`,
            [req.user.id, idProveedor, idFacturaVenta || null, score, comentario?.trim() || null]
        );

        return res.status(201).json({
            success: true,
            message: 'Reseña registrada exitosamente',
            resena: insertResult.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar reseña:', error);
        return res.status(500).json({ message: 'Error interno al registrar la reseña' });
    }
});

// ──────────────────────────────────────────────
// GET /api/resenas/proveedor/:idProveedor — Obtener reseñas de un proveedor (PÚBLICO)
// ──────────────────────────────────────────────
router.get('/proveedor/:idProveedor', async (req, res) => {
    try {
        const { idProveedor } = req.params;

        const result = await pool.query(
            `SELECT 
                r.id_resena           AS "idResena",
                r.calificacion,
                r.comentario,
                r.created_at          AS "fecha",
                r.id_factura_venta    AS "idFacturaVenta",
                c.nombre_usuario      AS "cliente"
             FROM resenas r
             JOIN cliente c ON r.id_cliente = c.id_cliente
             WHERE r.id_proveedor = $1
             ORDER BY r.created_at DESC`,
            [idProveedor]
        );

        const total = result.rows.length;
        let promedio = 0;
        const distribucion = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

        if (total > 0) {
            let suma = 0;
            result.rows.forEach(r => {
                suma += r.calificacion;
                if (distribucion[r.calificacion] !== undefined) {
                    distribucion[r.calificacion]++;
                }
            });
            promedio = parseFloat((suma / total).toFixed(1));
        }

        return res.json({
            success: true,
            promedio,
            total,
            distribucion,
            resenas: result.rows
        });

    } catch (error) {
        console.error('Error al obtener reseñas del proveedor:', error);
        return res.status(500).json({ message: 'Error interno al obtener reseñas' });
    }
});

// ──────────────────────────────────────────────
// GET /api/resenas/mis-resenas — Reseñas del proveedor autenticado (PRIVADO)
// ──────────────────────────────────────────────
router.get('/mis-resenas', verificarJWT, async (req, res) => {
    try {
        if (req.user.tipo !== 'Proveedor') {
            return res.status(403).json({ message: 'Solo los proveedores pueden consultar sus reseñas recibidas' });
        }

        const idProveedor = req.user.id;

        const result = await pool.query(
            `SELECT 
                r.id_resena           AS "idResena",
                r.calificacion,
                r.comentario,
                r.created_at          AS "fecha",
                r.id_factura_venta    AS "idFacturaVenta",
                c.nombre_usuario      AS "cliente"
             FROM resenas r
             JOIN cliente c ON r.id_cliente = c.id_cliente
             WHERE r.id_proveedor = $1
             ORDER BY r.created_at DESC`,
            [idProveedor]
        );

        const total = result.rows.length;
        let promedio = 0;
        const distribucion = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

        if (total > 0) {
            let suma = 0;
            result.rows.forEach(r => {
                suma += r.calificacion;
                if (distribucion[r.calificacion] !== undefined) {
                    distribucion[r.calificacion]++;
                }
            });
            promedio = parseFloat((suma / total).toFixed(1));
        }

        return res.json({
            success: true,
            promedio,
            total,
            distribucion,
            resenas: result.rows
        });

    } catch (error) {
        console.error('Error al obtener mis reseñas:', error);
        return res.status(500).json({ message: 'Error interno al obtener mis reseñas' });
    }
});

export default router;
