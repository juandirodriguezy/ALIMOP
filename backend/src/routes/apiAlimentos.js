import { Router } from 'express';
import { pool } from '../config/database.js';
import { verificarJWT } from './Auth.api.routes.js';
import multer from 'multer';
import imagekit from '../config/imagekit.js';

// Configurar multer en memoria para subir a ImageKit
const upload = multer({ storage: multer.memoryStorage() });

const router = Router();

// ──────────────────────────────────────────────
// GET /alimentos — Búsqueda general
// ──────────────────────────────────────────────
router.get('/alimentos', async (req, res) => {
    try {
        const {
            q = '',
            categoria,
            clase,
            minPrecio,
            maxPrecio,
            orden,
            idProveedor,
            disponible
        } = req.query;

        let queryText = `
            SELECT 
                a.id_alimento             AS "idAlimento",
                a.nombre,
                a.tipo_alimento           AS categoria,
                a.valor_unidad            AS precio,
                a.cantidad,
                a.fecha_vencimiento       AS "fechaVencimiento",
                a.fecha_produccion        AS "fechaProduccion",
                a.clase,
                a.nivel,
                a.manipulacion,
                a.conservacion,
                a.imagen_url              AS "imagenUrl",
                a.id_proveedor            AS "idProveedor",
                p.nombre_establecimiento  AS "nombreEstablecimiento"
            FROM alimentos a
            LEFT JOIN proveedor p ON a.id_proveedor = p.id_proveedor
            WHERE 1=1
        `;

        const values = [];
        let paramIdx = 1;

        if (q && q.trim()) {
            queryText += ` AND (a.nombre ILIKE $${paramIdx} OR a.tipo_alimento::text ILIKE $${paramIdx})`;
            values.push(`%${q.trim()}%`);
            paramIdx++;
        }

        if (categoria && categoria !== 'Todas') {
            queryText += ` AND a.tipo_alimento::text = $${paramIdx}`;
            values.push(categoria);
            paramIdx++;
        }

        if (clase && clase !== 'Todas') {
            queryText += ` AND a.clase ILIKE $${paramIdx}`;
            values.push(clase);
            paramIdx++;
        }

        if (minPrecio !== undefined && minPrecio !== '' && !isNaN(Number(minPrecio))) {
            queryText += ` AND a.valor_unidad >= $${paramIdx}`;
            values.push(Number(minPrecio));
            paramIdx++;
        }

        if (maxPrecio !== undefined && maxPrecio !== '' && !isNaN(Number(maxPrecio))) {
            queryText += ` AND a.valor_unidad <= $${paramIdx}`;
            values.push(Number(maxPrecio));
            paramIdx++;
        }

        if (idProveedor && !isNaN(Number(idProveedor))) {
            queryText += ` AND a.id_proveedor = $${paramIdx}`;
            values.push(Number(idProveedor));
            paramIdx++;
        }

        if (disponible !== 'false') {
            queryText += ` AND a.cantidad > 0`;
        }

        // Ordenamiento seguro
        switch (orden) {
            case 'precio_asc':
                queryText += ` ORDER BY a.valor_unidad ASC`;
                break;
            case 'precio_desc':
                queryText += ` ORDER BY a.valor_unidad DESC`;
                break;
            case 'vencimiento_asc':
                queryText += ` ORDER BY a.fecha_vencimiento ASC`;
                break;
            case 'recientes':
            default:
                queryText += ` ORDER BY a.id_alimento DESC`;
                break;
        }

        queryText += ` LIMIT 50`;

        const result = await pool.query(queryText, values);
        res.json(result.rows);

    } catch (error) {
        console.error('Error en búsqueda de alimentos:', error);
        res.status(500).json({ error: 'Error en la búsqueda' });
    }
});

// ──────────────────────────────────────────────
// GET /alimentos/publico/proveedor/:idProveedor — Alimentos de un proveedor (PÚBLICO)
// ──────────────────────────────────────────────
router.get('/alimentos/publico/proveedor/:idProveedor', async (req, res) => {
    try {
        const { idProveedor } = req.params;

        const result = await pool.query(
            `SELECT 
                id_alimento             AS "idAlimento",
                nombre,
                tipo_alimento           AS "tipoAlimento",
                fecha_vencimiento       AS "fechaVencimiento",
                fecha_produccion        AS "fechaProduccion",
                valor_unidad            AS "valorUnidad",
                cantidad,
                clase,
                nivel,
                manipulacion,
                conservacion,
                id_proveedor,
                imagen_url              AS "imagenUrl"
             FROM alimentos
             WHERE id_proveedor = $1 AND cantidad > 0`,
            [idProveedor]
        );

        return res.json({ success: true, alimentos: result.rows });

    } catch (error) {
        console.error('Error obteniendo alimentos públicos del proveedor:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// GET /proveedor/:idProveedor o /alimentos/proveedor/:idProveedor — Alimentos de un proveedor (PRIVADO)
// ──────────────────────────────────────────────
router.get(['/proveedor/:idProveedor', '/alimentos/proveedor/:idProveedor'], verificarJWT, async (req, res) => {
    try {
        const { idProveedor } = req.params;

        if (parseInt(req.user.id) !== parseInt(idProveedor)) {
            return res.status(403).json({ message: 'No autorizado' });
        }

        const result = await pool.query(
            `SELECT 
                id_alimento             AS "idAlimento",
                nombre,
                tipo_alimento           AS "tipoAlimento",
                fecha_vencimiento       AS "fechaVencimiento",
                fecha_produccion        AS "fechaProduccion",
                valor_unidad            AS "valorUnidad",
                cantidad,
                clase,
                nivel,
                manipulacion,
                conservacion,
                imagen_url              AS "imagenUrl"
             FROM alimentos
             WHERE id_proveedor = $1`,
            [idProveedor]
        );

        return res.json({ success: true, alimentos: result.rows });

    } catch (error) {
        console.error('Error obteniendo alimentos del proveedor:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// POST /alimentos — Crear un nuevo alimento
// ──────────────────────────────────────────────
router.post('/alimentos', verificarJWT, upload.single('imagen'), async (req, res) => {
    try {
        const {
            nombre,
            tipoAlimento,
            valorUnidad,
            cantidad,
            idProveedor,
            fechaProduccion,
            fechaVencimiento,
            clase,
            nivel,
            manipulacion,
            conservacion
        } = req.body;

        if (req.user.tipo !== 'Proveedor') {
            return res.status(403).json({ message: 'Solo los proveedores pueden agregar alimentos' });
        }

        if (parseInt(req.user.id) !== parseInt(idProveedor)) {
            return res.status(403).json({ message: 'No autorizado' });
        }

        // Subir imagen a ImageKit si existe
        let imagenUrl = null;
        if (req.file) {
            try {
                const result = await imagekit.upload({
                    file: req.file.buffer, // upload en memoria
                    fileName: `alimento_${Date.now()}_${req.file.originalname}`,
                    folder: '/alimop_productos' // Opcional
                });
                imagenUrl = result.url;
            } catch (uploadError) {
                console.warn("⚠️ Advertencia: No se pudo subir la imagen a ImageKit. Se continuará guardando el producto sin imagen.", uploadError.message);
                imagenUrl = null; // Fallback
            }
        }

        const insertResult = await pool.query(
            `INSERT INTO alimentos 
                (nombre, tipo_alimento, valor_unidad, cantidad, fecha_produccion, fecha_vencimiento, id_proveedor, clase, nivel, manipulacion, conservacion, imagen_url)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
             RETURNING id_alimento`,
            [
                nombre,
                tipoAlimento,
                valorUnidad,
                cantidad,
                fechaProduccion || null,
                fechaVencimiento || null,
                idProveedor,
                clase || null,
                nivel || null,
                manipulacion || null,
                conservacion || null,
                imagenUrl
            ]
        );

        const idAlimento = insertResult.rows[0].id_alimento;

        return res.status(201).json({
            success: true,
            message: 'Alimento creado exitosamente',
            idAlimento,
            imagenUrl
        });

    } catch (error) {
        console.error('Error creando alimento:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// PATCH /alimentos/:idAlimento — Actualizar cantidad
// ──────────────────────────────────────────────
router.patch('/alimentos/:idAlimento', verificarJWT, async (req, res) => {
    try {
        const { idAlimento } = req.params;
        const { cantidad } = req.body;

        if (cantidad === undefined || cantidad === null) {
            return res.status(400).json({ message: 'El campo cantidad es requerido' });
        }

        const alimentoResult = await pool.query(
            'SELECT id_proveedor FROM alimentos WHERE id_alimento = $1',
            [idAlimento]
        );

        if (alimentoResult.rows.length === 0) {
            return res.status(404).json({ message: 'Alimento no encontrado' });
        }

        if (parseInt(alimentoResult.rows[0].id_proveedor) !== parseInt(req.user.id)) {
            return res.status(403).json({ message: 'No autorizado: este alimento no te pertenece' });
        }

        await pool.query(
            'UPDATE alimentos SET cantidad = $1 WHERE id_alimento = $2',
            [cantidad, idAlimento]
        );

        return res.json({ success: true, message: 'Cantidad actualizada exitosamente' });

    } catch (error) {
        console.error('Error actualizando cantidad:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// PUT /alimentos/:idAlimento — Actualizar alimento completo
// ──────────────────────────────────────────────
router.put('/alimentos/:idAlimento', verificarJWT, upload.single('imagen'), async (req, res) => {
    try {
        const { idAlimento } = req.params;
        const {
            nombre,
            tipoAlimento,
            valorUnidad,
            cantidad,
            fechaProduccion,
            fechaVencimiento,
            clase,
            nivel,
            manipulacion,
            conservacion
        } = req.body;

        const alimentoResult = await pool.query(
            'SELECT id_proveedor, imagen_url FROM alimentos WHERE id_alimento = $1',
            [idAlimento]
        );

        if (alimentoResult.rows.length === 0) {
            return res.status(404).json({ message: 'Alimento no encontrado' });
        }

        if (parseInt(alimentoResult.rows[0].id_proveedor) !== parseInt(req.user.id)) {
            return res.status(403).json({ message: 'No autorizado: este alimento no te pertenece' });
        }

        // Subir nueva imagen si se envió una
        let imagenUrl = alimentoResult.rows[0].imagen_url;
        if (req.file) {
            try {
                const result = await imagekit.upload({
                    file: req.file.buffer,
                    fileName: `alimento_${Date.now()}_${req.file.originalname}`,
                    folder: '/alimop_productos'
                });
                imagenUrl = result.url;
            } catch (uploadError) {
                console.warn("⚠️ Advertencia: No se pudo subir la nueva imagen a ImageKit.", uploadError.message);
            }
        }

        const updateResult = await pool.query(
            `UPDATE alimentos 
             SET nombre = COALESCE($1, nombre),
                 tipo_alimento = COALESCE($2, tipo_alimento),
                 valor_unidad = COALESCE($3, valor_unidad),
                 cantidad = COALESCE($4, cantidad),
                 fecha_produccion = COALESCE($5, fecha_produccion),
                 fecha_vencimiento = COALESCE($6, fecha_vencimiento),
                 clase = COALESCE($7, clase),
                 nivel = COALESCE($8, nivel),
                 manipulacion = COALESCE($9, manipulacion),
                 conservacion = COALESCE($10, conservacion),
                 imagen_url = $11
             WHERE id_alimento = $12
             RETURNING id_alimento AS "idAlimento", nombre, tipo_alimento AS "tipoAlimento", valor_unidad AS "valorUnidad", cantidad, fecha_produccion AS "fechaProduccion", fecha_vencimiento AS "fechaVencimiento", clase, nivel, manipulacion, conservacion, imagen_url AS "imagenUrl"`,
            [
                nombre || null,
                tipoAlimento || null,
                valorUnidad !== undefined && valorUnidad !== '' ? valorUnidad : null,
                cantidad !== undefined && cantidad !== '' ? cantidad : null,
                fechaProduccion || null,
                fechaVencimiento || null,
                clase || null,
                nivel || null,
                manipulacion || null,
                conservacion || null,
                imagenUrl,
                idAlimento
            ]
        );

        return res.json({
            success: true,
            message: 'Alimento actualizado exitosamente',
            alimento: updateResult.rows[0]
        });

    } catch (error) {
        console.error('Error actualizando alimento:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// DELETE /alimentos/:idAlimento — Eliminar alimento
// ──────────────────────────────────────────────
router.delete('/alimentos/:idAlimento', verificarJWT, async (req, res) => {
    try {
        const { idAlimento } = req.params;

        const alimentoResult = await pool.query(
            'SELECT id_proveedor FROM alimentos WHERE id_alimento = $1',
            [idAlimento]
        );

        if (alimentoResult.rows.length === 0) {
            return res.status(404).json({ message: 'Alimento no encontrado' });
        }

        if (parseInt(alimentoResult.rows[0].id_proveedor) !== parseInt(req.user.id)) {
            return res.status(403).json({ message: 'No autorizado: este alimento no te pertenece' });
        }

        await pool.query('DELETE FROM alimentos WHERE id_alimento = $1', [idAlimento]);

        return res.json({ success: true, message: 'Alimento eliminado exitosamente' });

    } catch (error) {
        console.error('Error eliminando alimento:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

export default router;