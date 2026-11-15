import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    host:     process.env.DB_HOST,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port:     parseInt(process.env.DB_PORT) || 5432,
    max:      10,         // máximo de conexiones en el pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

// Verificar conexión al iniciar (solo en desarrollo y producción, no en tests)
if (process.env.NODE_ENV !== 'test') {
    pool.connect((err, client, release) => {
        if (err) {
            console.error('❌ Error conectando a PostgreSQL:', err.message);
        } else {
            console.log('✅ Conectado a PostgreSQL correctamente');
            release();
        }
    });
}

// Wrapper para mantener compatibilidad con la sintaxis pool.query()
export { pool };