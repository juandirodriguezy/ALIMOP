import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';

// Importar rutas API
import authApiRoutes from './src/routes/Auth.api.routes.js';
import usuariosApiRoutes from './src/routes/Usuarios.api.routes.js';
import apiAlimentos from './src/routes/apiAlimentos.js';
import pedidosApiRoutes from './src/routes/Pedidos.api.routes.js';
import apiResenas from './src/routes/apiResenas.js';

dotenv.config();

// Iniciar
const app = express();

// Configuraciones
app.set('port', process.env.PORT || 8080);

// CORS Configuration
const corsOptions = {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

// Middleware
app.use(cors(corsOptions));
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({extended: true}));

// Middleware de logging HTTP en desarrollo (inactivo en tests)
if (process.env.NODE_ENV !== 'test') {
    app.use((req, res, next) => {
        const start = Date.now();
        res.on('finish', () => {
            const duration = Date.now() - start;
            let icon = '✅';
            if (res.statusCode >= 500) {
                icon = '❌';
            } else if (res.statusCode >= 400) {
                icon = '⚠️';
            }
            console.log(`${icon} [${req.method}] ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
        });
        next();
    });
}

// RUTAS API (JWT)
app.use('/api/auth', authApiRoutes);
app.use('/api/usuarios', usuariosApiRoutes);
app.use('/api/pedidos', pedidosApiRoutes);
app.use('/api/resenas', apiResenas);
app.use('/api', apiAlimentos);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'ALIMOP API running' });
});

// Manejo de errores CORS
app.use((err, req, res, next) => {
    if (err.message === 'Not allowed by CORS') {
        res.status(403).json({ message: 'CORS error' });
    } else {
        next(err);
    }
});

// Iniciar servidor
if (process.env.NODE_ENV !== 'test') {
    app.listen(app.get('port'), () => {
        console.log(`Servidor corriendo en puerto: ${app.get('port')}`);
        console.log(`Frontend React disponible en: http://localhost:3000`);
        console.log(`API disponible en: http://localhost:${app.get('port')}/api`);
    });
}

export default app;