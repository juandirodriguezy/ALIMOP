# Etapa 1: Construcción de la aplicación React con Vite
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Etapa 2: Servidor web ultraliviano con Nginx para servir la SPA
FROM nginx:alpine

# Reemplazar configuración predeterminada de Nginx con la configuración SPA
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Copiar los artefactos estáticos compilados desde la etapa de builder
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
