# Dockerfile template notes

Plantilla y recomendaciones para Dockerfiles en los microservicios:

- Usar multi-stage builds para reducir tamaño de imagen (build / runtime).
- Para Java Spring Boot: construir con Maven (`mvn package`) y copiar `target/*.jar` a imagen `openjdk:17-jdk-slim` o similar.
- Para Node/Vite frontend: usar `node:20-alpine` para build y servir con `nginx:alpine` en runtime.
- Incluir un `HEALTHCHECK` simple para detectar contenedores no saludables.

Ejemplo (Node build -> Nginx):

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

HEALTHCHECK --interval=30s CMD wget -q --spider http://localhost || exit 1
```
