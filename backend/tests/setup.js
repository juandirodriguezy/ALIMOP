// Configuración global para los tests
import dotenv from 'dotenv';
dotenv.config();

process.env.NODE_ENV = 'test';
// Usaremos la misma DB pero podríamos cambiarla a un _test si existiera
process.env.DB_HOST = process.env.DB_HOST || 'localhost';
process.env.DB_USER = process.env.DB_USER || 'postgres';
process.env.DB_PASSWORD = process.env.DB_PASSWORD || 'adminps26';
process.env.DB_DATABASE = process.env.DB_DATABASE || 'alimop';
