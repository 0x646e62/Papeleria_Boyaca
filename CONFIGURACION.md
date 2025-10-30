# Microservicio Categorías

## Configuración

- **Puerto:** 8081
- **Schema PostgreSQL:** ms_categorias
- **Base de datos:** Supabase PostgreSQL

## Arquitectura Hexagonal

### Domain Layer
- `Categoria`: Modelo de dominio
- `CategoriaRepository`: Puerto del repositorio
- `CategoriaService`: Lógica de negocio

### Infrastructure Layer
- `CategoriaEntity`: Entidad JPA
- `CategoriaJpaRepository`: Repositorio Spring Data JPA
- `CategoriaRepositoryImpl`: Adaptador del repositorio
- `CategoriaController`: API REST

## Endpoints

- `GET /api/categorias` - Listar todas las categorías
- `GET /api/categorias/{id}` - Obtener categoría por ID
- `POST /api/categorias` - Crear nueva categoría
- `PUT /api/categorias/{id}` - Actualizar categoría
- `DELETE /api/categorias/{id}` - Eliminar categoría
- `GET /api/categorias/codigo/{codigo}` - Buscar por código
- `GET /api/categorias/activas` - Listar categorías activas

## Swagger UI

http://localhost:8081/swagger-ui.html
