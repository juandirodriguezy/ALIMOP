# Etapa 1: Compilación de dependencias y módulos nativos
FROM node:24-alpine AS builder

WORKDIR /app

# Herramientas necesarias para compilar módulos C++ nativos (ej. bcrypt)
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY . .

# Etapa 2: Imagen final liviana de producción
FROM node:24-alpine

WORKDIR /app

# Copiar dependencias y código fuente pre-instalado
COPY --from=builder /app /app

# Seguridad: Ejecutar bajo el usuario estándar no-root de Alpine
USER node

EXPOSE 8080

CMD [ "node", "app.js" ]
