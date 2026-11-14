import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { pool } from '../config/database.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'alimop_jwt_secret_key';
const SALT_ROUNDS = 12;

// ──────────────────────────────────────────────
// Middleware para verificar JWT
// ──────────────────────────────────────────────
export function verificarJWT(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token no proporcionado' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token inválido o expirado' });
    }
}

// ──────────────────────────────────────────────
// POST /login — Devuelve JWT
// ──────────────────────────────────────────────
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email y contraseña requeridos' });
        }

        // Buscar primero en tabla cliente (PostgreSQL usa $1 en lugar de ?)
        let result = await pool.query('SELECT * FROM cliente WHERE correo = $1', [email]);
        let usuarios = result.rows;

        let usuario = null;
        let tipo = 'Cliente';

        if (usuarios.length > 0) {
            usuario = usuarios[0];

            const passwordValida = await bcrypt.compare(password, usuario.contrasena);
            if (!passwordValida) {
                return res.status(401).json({ message: 'Credenciales inválidas' });
            }

        } else {
            // Buscar en tabla proveedor
            result = await pool.query('SELECT * FROM proveedor WHERE correo = $1', [email]);
            usuarios = result.rows;

            if (usuarios.length === 0) {
                return res.status(401).json({ message: 'Usuario no encontrado' });
            }

            usuario = usuarios[0];
            tipo = 'Proveedor';

            const passwordValida = await bcrypt.compare(password, usuario.contrasena);
            if (!passwordValida) {
                return res.status(401).json({ message: 'Credenciales inválidas' });
            }
        }

        // Crear JWT (PostgreSQL devuelve nombres de columna en minúscula)
        const token = jwt.sign(
            {
                id: usuario.id_cliente || usuario.id_proveedor,
                email: usuario.correo,
                nombreUsuario: usuario.nombre_usuario || usuario.nombre_proveedor,
                tipo: tipo
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.json({
            success: true,
            message: 'Login exitoso',
            token,
            user: {
                id: usuario.id_cliente || usuario.id_proveedor,
                email: usuario.correo,
                nombreUsuario: usuario.nombre_usuario || usuario.nombre_proveedor,
                tipo: tipo
            }
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// GET /verify — Verificar Token
// ──────────────────────────────────────────────
router.get('/verify', verificarJWT, async (req, res) => {
    try {
        const { id, tipo } = req.user;

        let result, usuario;

        if (tipo === 'Cliente') {
            result = await pool.query('SELECT * FROM cliente WHERE id_cliente = $1', [id]);
            usuario = result.rows[0];
        } else {
            result = await pool.query('SELECT * FROM proveedor WHERE id_proveedor = $1', [id]);
            usuario = result.rows[0];
        }

        if (!usuario) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        return res.json({
            success: true,
            user: {
                id: usuario.id_cliente || usuario.id_proveedor,
                email: usuario.correo,
                nombreUsuario: usuario.nombre_usuario || usuario.nombre_proveedor,
                tipo: tipo
            }
        });

    } catch (error) {
        console.error('Error verificando token:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// POST /registroCliente
// ──────────────────────────────────────────────
router.post('/registroCliente', async (req, res) => {
    try {
        const { Regnombre, Regemail, Regpassword } = req.body;

        if (!Regnombre || !Regemail || !Regpassword) {
            return res.status(400).json({ message: 'Todos los campos son requeridos' });
        }

        // Verificar si el correo ya existe
        const existentes = await pool.query('SELECT id_cliente FROM cliente WHERE correo = $1', [Regemail]);
        if (existentes.rows.length > 0) {
            return res.status(400).json({ message: 'El correo ya está registrado' });
        }

        // Hashear contraseña
        const hash = await bcrypt.hash(Regpassword.trim(), SALT_ROUNDS);

        // Insertar — PostgreSQL usa RETURNING para obtener el id generado
        const insertResult = await pool.query(
            'INSERT INTO cliente (nombre_usuario, correo, contrasena) VALUES ($1, $2, $3) RETURNING *',
            [Regnombre, Regemail, hash]
        );
        const usuario = insertResult.rows[0];

        const token = jwt.sign(
            {
                id: usuario.id_cliente,
                email: usuario.correo,
                nombreUsuario: usuario.nombre_usuario,
                tipo: 'Cliente'
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.json({
            success: true,
            message: 'Cliente registrado exitosamente',
            token,
            user: {
                id: usuario.id_cliente,
                email: usuario.correo,
                nombreUsuario: usuario.nombre_usuario,
                tipo: 'Cliente'
            }
        });

    } catch (error) {
        console.error('Error en registro de cliente:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ──────────────────────────────────────────────
// POST /registroProveedor
// ──────────────────────────────────────────────
router.post('/registroProveedor', async (req, res) => {
    try {
        const {
            Regnombre,
            Regemail,
            Regpassword,
            nombreEstablecimiento,
            direccionEstablecimiento,
            telefonoEstablecimiento
        } = req.body;

        if (!Regnombre || !Regemail || !Regpassword || !nombreEstablecimiento) {
            return res.status(400).json({ message: 'Todos los campos son requeridos' });
        }

        // Verificar si el correo ya existe
        const existentes = await pool.query('SELECT id_proveedor FROM proveedor WHERE correo = $1', [Regemail]);
        if (existentes.rows.length > 0) {
            return res.status(400).json({ message: 'El correo ya está registrado' });
        }

        // Hashear contraseña
        const hash = await bcrypt.hash(Regpassword.trim(), SALT_ROUNDS);

        // Insertar con RETURNING
        const insertResult = await pool.query(
            `INSERT INTO proveedor 
             (nombre_proveedor, correo, contrasena, nombre_establecimiento, direccion, telefono)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [Regnombre, Regemail, hash, nombreEstablecimiento, direccionEstablecimiento || null, telefonoEstablecimiento || null]
        );
        const usuario = insertResult.rows[0];

        const token = jwt.sign(
            {
                id: usuario.id_proveedor,
                email: usuario.correo,
                nombreUsuario: usuario.nombre_proveedor,
                tipo: 'Proveedor'
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.json({
            success: true,
            message: 'Proveedor registrado exitosamente',
            token,
            user: {
                id: usuario.id_proveedor,
                email: usuario.correo,
                nombreUsuario: usuario.nombre_proveedor,
                tipo: 'Proveedor'
            }
        });

    } catch (error) {
        console.error('Error en registro de proveedor:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

export default router;
