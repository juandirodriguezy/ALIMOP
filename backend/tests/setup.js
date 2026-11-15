// Configuración global para los tests
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_alimop_2026';
process.env.PORT = '8081';
