import express from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../config/database.js';
import { verificarJWT } from './Auth.api.routes.js';

const router = express.Router();
const SALT_ROUNDS = 12;

// ──────────────────────────────────────────────
// GET /clientes/:id
// ──────────────────────────────────────────────
router.get('/clientes/:id', verificarJWT, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT id_cliente, nombre_usuario, correo FROM cliente WHERE id_cliente = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Cliente no encontrado' });
        }

        const usuario = result.rows[0];
        return res.json({
            success: true,
            user: {
                id: usuario.id_cliente,
                nombreUsuario: usuario.nombre_usuario,
                correo: usuario.correo,
                tipo: 'Cliente'
            }
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// POST /clientes/:id/actualizar
// ──────────────────────────────────────────────
router.post('/clientes/:id/actualizar', verificarJWT, async (req, res) => {
    try {
        const { id } = req.params;
        const { nombreUsuario, correo, contrasena } = req.body;

        if (parseInt(req.user.id) !== parseInt(id)) {
            return res.status(403).json({ message: 'No autorizado' });
        }

        let query, params;
        if (contrasena && contrasena.trim() !== '') {
            const hash = await bcrypt.hash(contrasena.trim(), SALT_ROUNDS);
            query = `UPDATE cliente 
                     SET nombre_usuario = $1, correo = $2, contrasena = $3
                     WHERE id_cliente = $4`;
            params = [nombreUsuario, correo, hash, id];
        } else {
            query = `UPDATE cliente 
                     SET nombre_usuario = $1, correo = $2
                     WHERE id_cliente = $3`;
            params = [nombreUsuario, correo, id];
        }

        await pool.query(query, params);

        return res.json({
            success: true,
            message: 'Perfil actualizado exitosamente',
            user: { id, nombreUsuario, correo, tipo: 'Cliente' }
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// GET /proveedores — Lista pública
// ──────────────────────────────────────────────
router.get('/proveedores', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id_proveedor              AS "idProveedor",
                    nombre_proveedor          AS "nombreUsuario",
                    correo,
                    nombre_establecimiento    AS "nombreEstablecimiento",
                    direccion                 AS "direccionEstablecimiento",
                    telefono                  AS "telefonoEstablecimiento"
             FROM proveedor`
        );
        return res.json(result.rows);

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// GET /proveedores/:id (autenticado)
// ──────────────────────────────────────────────
router.get('/proveedores/:id', verificarJWT, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT id_proveedor, nombre_proveedor, correo, nombre_establecimiento, direccion, telefono FROM proveedor WHERE id_proveedor = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Proveedor no encontrado' });
        }

        const u = result.rows[0];
        return res.json({
            success: true,
            user: {
                id: u.id_proveedor,
                nombrePropietario: u.nombre_proveedor,
                nombreUsuario: u.nombre_proveedor,
                correo: u.correo,
                nombreEstablecimiento: u.nombre_establecimiento,
                direccionEstablecimiento: u.direccion,
                telefonoEstablecimiento: u.telefono,
                tipo: 'Proveedor'
            }
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// GET /proveedores/:id/publico
// ──────────────────────────────────────────────
router.get('/proveedores/:id/publico', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT id_proveedor              AS "idProveedor",
                    nombre_proveedor          AS "nombreUsuario",
                    correo,
                    nombre_establecimiento    AS "nombreEstablecimiento",
                    direccion                 AS "direccionEstablecimiento",
                    telefono                  AS "telefonoEstablecimiento"
             FROM proveedor
             WHERE id_proveedor = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Proveedor no encontrado' });
        }

        return res.json(result.rows[0]);

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// POST /proveedores/:id/actualizar
// ──────────────────────────────────────────────
router.post('/proveedores/:id/actualizar', verificarJWT, async (req, res) => {
    try {
        const { id } = req.params;
        const { nombrePropietario, correo, contrasena, nombreEstablecimiento, direccionEstablecimiento, telefonoEstablecimiento } = req.body;

        if (parseInt(req.user.id) !== parseInt(id)) {
            return res.status(403).json({ message: 'No autorizado' });
        }

        let query, params;
        if (contrasena && contrasena.trim() !== '') {
            const hash = await bcrypt.hash(contrasena.trim(), SALT_ROUNDS);
            query = `UPDATE proveedor 
                     SET nombre_proveedor = $1, correo = $2, contrasena = $3,
                         nombre_establecimiento = $4, direccion = $5, telefono = $6
                     WHERE id_proveedor = $7`;
            params = [nombrePropietario, correo, hash, nombreEstablecimiento, direccionEstablecimiento, telefonoEstablecimiento, id];
        } else {
            query = `UPDATE proveedor 
                     SET nombre_proveedor = $1, correo = $2,
                         nombre_establecimiento = $3, direccion = $4, telefono = $5
                     WHERE id_proveedor = $6`;
            params = [nombrePropietario, correo, nombreEstablecimiento, direccionEstablecimiento, telefonoEstablecimiento, id];
        }

        await pool.query(query, params);

        return res.json({
            success: true,
            message: 'Perfil actualizado exitosamente',
            user: {
                id,
                nombrePropietario,
                nombreUsuario: nombrePropietario,
                correo,
                nombreEstablecimiento,
                direccionEstablecimiento,
                telefonoEstablecimiento,
                tipo: 'Proveedor'
            }
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

export default router;
