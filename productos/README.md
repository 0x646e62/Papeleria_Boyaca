# Microservicio de Productos - Papelería Boyacá

## Descripción
Microservicio independiente para la gestión de productos de la Papelería Boyacá. Implementado con arquitectura hexagonal (puertos y adaptadores) usando Spring Boot 3.5.7.

## Características
- ✅ CRUD completo de productos
- ✅ Filtrado por categorías
- ✅ Gestión de stock
- ✅ Productos activos/inactivos
- ✅ Arquitectura hexagonal
- ✅ Documentación automática con Swagger/OpenAPI
- ✅ Conexión a base de datos Supabase (PostgreSQL)

## Tecnologías
- Java 17
- Spring Boot 3.5.7
- Spring Data JPA
- PostgreSQL (Supabase)
- Lombok
- SpringDoc OpenAPI
- Maven

## Estructura del Proyecto (Arquitectura Hexagonal)

```
productos/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── productos/
│   │   │       ├── ProductosApplication.java
│   │   │       ├── domain/                    # Núcleo del negocio
│   │   │       │   ├── model/
│   │   │       │   │   └── Producto.java
│   │   │       │   ├── repository/            # Puerto (interfaz)
│   │   │       │   │   └── ProductoRepository.java
│   │   │       │   └── service/
│   │   │       │       └── ProductoService.java
│   │   │       └── infrastructure/            # Adaptadores
│   │   │           ├── config/
│   │   │           │   └── OpenApiConfig.java
│   │   │           ├── persistence/           # Adaptador BD
│   │   │           │   ├── entity/
│   │   │           │   │   └── ProductoEntity.java
│   │   │           │   ├── ProductoJpaRepository.java
│   │   │           │   └── ProductoRepositoryImpl.java
│   │   │           └── rest/                  # Adaptador REST
│   │   │               └── ProductoController.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
└── pom.xml
```

## Configuración

### Variables de Entorno
Crea un archivo `.env` en la raíz del proyecto con:

```env
SERVER_PORT=8082
DB_HOST=aws-1-us-east-2.pooler.supabase.com
DB_PORT=5432
DB_NAME=postgres
DB_USERNAME=tu_usuario
DB_PASSWORD=tu_password
JPA_DDL_AUTO=none
JPA_SHOW_SQL=true
```

## Ejecución

### Con Maven Wrapper
```bash
./mvnw spring-boot:run
```

### Con Maven instalado
```bash
mvn spring-boot:run
```

El servicio estará disponible en: `http://localhost:8082`

## Documentación API

### Swagger UI
Accede a la documentación interactiva en:
```
http://localhost:8082/swagger-ui.html
```

### OpenAPI JSON
```
http://localhost:8082/api-docs
```

## Endpoints Principales

### Productos
- `POST /api/productos` - Crear producto
- `GET /api/productos` - Listar todos los productos
- `GET /api/productos/{id}` - Obtener producto por ID
- `GET /api/productos/activos` - Listar productos activos
- `GET /api/productos/categoria/{idCategoria}` - Productos por categoría
- `GET /api/productos/activos/categoria/{idCategoria}` - Productos activos por categoría
- `PUT /api/productos/{id}` - Actualizar producto
- `PATCH /api/productos/{id}/stock` - Actualizar solo el stock
- `DELETE /api/productos/{id}` - Eliminar producto

## Modelo de Datos

### Producto
```json
{
  "idProducto": 1,
  "nombre": "Cuaderno Norma 100 hojas",
  "descripcion": "Cuaderno universitario con espiral",
  "precio": 15000.00,
  "stock": 50,
  "imagenUrl": "https://example.com/imagen.jpg",
  "idCategoria": 1,
  "activo": true,
  "fechaCreacion": "2025-10-30T10:00:00"
}
```

## Base de Datos

### Tabla: productos
```sql
CREATE TABLE productos (
    id_producto SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2) NOT NULL,
    stock INTEGER NOT NULL,
    imagen_url VARCHAR(255),
    id_categoria INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
);
```

## Desarrollo

### Compilar
```bash
./mvnw clean compile
```

### Ejecutar tests
```bash
./mvnw test
```

### Empaquetar
```bash
./mvnw clean package
```

## Arquitectura Hexagonal

Este proyecto sigue los principios de la arquitectura hexagonal:

- **Domain (Núcleo)**: Contiene la lógica de negocio pura, independiente de frameworks
  - `Producto`: Modelo de dominio
  - `ProductoRepository`: Puerto (interfaz)
  - `ProductoService`: Lógica de negocio

- **Infrastructure (Adaptadores)**: Implementaciones concretas
  - **Persistence**: Adaptador para base de datos (JPA/PostgreSQL)
  - **REST**: Adaptador para API HTTP
  - **Config**: Configuraciones del framework

## Licencia
MIT
