# Microservicio Productos

## Configuración

- **Puerto:** 8082
- **Schema PostgreSQL:** ms_productos
- **Base de datos:** Supabase PostgreSQL

## Arquitectura Hexagonal

### Domain Layer
- `Producto`: Modelo de dominio
- `ProductoRepository`: Puerto del repositorio
- `ProductoService`: Lógica de negocio

### Infrastructure Layer
- `ProductoEntity`: Entidad JPA
- `ProductoJpaRepository`: Repositorio Spring Data JPA
- `ProductoRepositoryImpl`: Adaptador del repositorio
- `ProductoController`: API REST

## Endpoints

- `GET /api/productos` - Listar todos los productos
- `GET /api/productos/{id}` - Obtener producto por ID
- `POST /api/productos` - Crear nuevo producto
- `PUT /api/productos/{id}` - Actualizar producto
- `DELETE /api/productos/{id}` - Eliminar producto
- `GET /api/productos/codigo/{codigo}` - Buscar por código
- `GET /api/productos/categoria/{categoriaId}` - Buscar por categoría
- `GET /api/productos/activos` - Listar productos activos
- `PUT /api/productos/{id}/stock` - Actualizar stock

## Swagger UI

http://localhost:8082/swagger-ui.html
