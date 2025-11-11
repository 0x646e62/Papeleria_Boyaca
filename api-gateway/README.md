# API Gateway - Papelería Boyacá

## 🎯 ¿Qué es el API Gateway?

El API Gateway es el **punto de entrada único** para todos los microservicios. Funciona como un "portero inteligente" que:

```
Cliente (Frontend/App)
         ↓
   API Gateway (8080)
         ↓
    ┌────┴────┬─────┬────────┬──────────┬────────┐
    ↓         ↓     ↓        ↓          ↓        ↓
Categorias Productos Pedidos Direcciones Auth Usuarios
  (8081)   (8082)   (8083)    (8084)   (8085)  (8086)
```

## ✅ Ventajas

- **Puerto único**: Cliente solo conoce `localhost:8080`
- **Enrutamiento**: Redirige a cada microservicio automáticamente
- **CORS**: Configuración centralizada
- **Circuit Breaker**: Protección contra fallos
- **Rate Limiting**: Control de tráfico
- **Load Balancing**: Distribución de carga

## 🚀 Uso

### Antes (sin Gateway):
```bash
# Cliente debe conocer todos los puertos
http://localhost:8081/api/categorias
http://localhost:8082/api/productos
http://localhost:8083/api/pedidos
http://localhost:8084/api/direcciones
http://localhost:8085/api/auth
http://localhost:8086/api/usuarios
```

### Después (con Gateway):
```bash
# Cliente solo conoce el Gateway
http://localhost:8080/api/categorias
http://localhost:8080/api/productos
http://localhost:8080/api/pedidos
http://localhost:8080/api/direcciones
http://localhost:8080/api/auth
http://localhost:8080/api/usuarios
```

## 📝 Configuración

Las rutas están configuradas en `application.properties`:

```properties
# Ejemplo: Productos
spring.cloud.gateway.routes[1].uri=http://localhost:8082
spring.cloud.gateway.routes[1].predicates[0]=Path=/api/productos/**
```

## 🏃 Ejecutar

```bash
cd api-gateway
mvn spring-boot:run
```

Gateway estará disponible en: `http://localhost:8080`

## 🔧 Variables de Entorno

```bash
# Personalizar hosts y puertos
export CATEGORIAS_HOST=localhost
export CATEGORIAS_PORT=8081
export PRODUCTOS_HOST=localhost
export PRODUCTOS_PORT=8082
# ... etc
```

## 🐳 Docker

Con Docker, los servicios se comunican por nombres:

```yaml
# docker-compose.yml
CATEGORIAS_HOST=categorias
PRODUCTOS_HOST=productos
```
