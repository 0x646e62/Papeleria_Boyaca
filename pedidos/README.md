# Microservicio de Pedidos - Papelería Boyacá

## Descripción
Microservicio independiente para la gestión de pedidos de la Papelería Boyacá. Implementado con arquitectura hexagonal (puertos y adaptadores) usando Spring Boot 3.5.7.

## Características
- ✅ CRUD completo de pedidos
- ✅ Gestión de detalles de pedidos (múltiples productos por pedido)
- ✅ Estados de pedidos (PENDIENTE, PROCESANDO, ENVIADO, ENTREGADO, CANCELADO)
- ✅ Filtrado por usuario y estado
- ✅ Cálculo automático de totales
- ✅ Transacciones para garantizar integridad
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
pedidos/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── pedidos/
│   │   │       ├── PedidosApplication.java
│   │   │       ├── domain/                    # Núcleo del negocio
│   │   │       │   ├── model/
│   │   │       │   │   ├── Pedido.java
│   │   │       │   │   └── DetallePedido.java
│   │   │       │   ├── repository/            # Puertos (interfaces)
│   │   │       │   │   ├── PedidoRepository.java
│   │   │       │   │   └── DetallePedidoRepository.java
│   │   │       │   └── service/
│   │   │       │       └── PedidoService.java
│   │   │       └── infrastructure/            # Adaptadores
│   │   │           ├── config/
│   │   │           │   └── OpenApiConfig.java
│   │   │           ├── persistence/           # Adaptador BD
│   │   │           │   ├── entity/
│   │   │           │   │   ├── PedidoEntity.java
│   │   │           │   │   └── DetallePedidoEntity.java
│   │   │           │   ├── PedidoJpaRepository.java
│   │   │           │   ├── DetallePedidoJpaRepository.java
│   │   │           │   ├── PedidoRepositoryImpl.java
│   │   │           │   └── DetallePedidoRepositoryImpl.java
│   │   │           └── rest/                  # Adaptador REST
│   │   │               └── PedidoController.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
└── pom.xml
```

## Configuración

### Variables de Entorno
Crea un archivo `.env` en la raíz del proyecto con:

```env
SERVER_PORT=8083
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

El servicio estará disponible en: `http://localhost:8083`

## Documentación API

### Swagger UI
Accede a la documentación interactiva en:
```
http://localhost:8083/swagger-ui.html
```

### OpenAPI JSON
```
http://localhost:8083/api-docs
```

## Endpoints Principales

### Pedidos
- `POST /api/pedidos` - Crear pedido con detalles
- `GET /api/pedidos` - Listar todos los pedidos
- `GET /api/pedidos/{id}` - Obtener pedido por ID con detalles
- `GET /api/pedidos/usuario/{idUsuario}` - Pedidos de un usuario
- `GET /api/pedidos/estado/{estado}` - Filtrar por estado
- `PATCH /api/pedidos/{id}/estado` - Actualizar estado
- `PATCH /api/pedidos/{id}/cancelar` - Cancelar pedido
- `DELETE /api/pedidos/{id}` - Eliminar pedido y detalles

## Modelo de Datos

### Pedido con Detalles
```json
{
  "idPedido": 1,
  "idUsuario": 1,
  "total": 150000.00,
  "estado": "PENDIENTE",
  "activo": true,
  "fechaCreacion": "2025-10-30T11:00:00",
  "detalles": [
    {
      "idDetalle": 1,
      "idPedido": 1,
      "idProducto": 1,
      "cantidad": 2,
      "subtotal": 30000.00
    },
    {
      "idDetalle": 2,
      "idPedido": 1,
      "idProducto": 2,
      "cantidad": 4,
      "subtotal": 120000.00
    }
  ]
}
```

### Estados de Pedidos
- `PENDIENTE`: Pedido creado, esperando procesamiento
- `PROCESANDO`: Pedido en proceso de preparación
- `ENVIADO`: Pedido enviado al cliente
- `ENTREGADO`: Pedido entregado exitosamente
- `CANCELADO`: Pedido cancelado

## Base de Datos

### Schema: ms_pedidos

#### Tabla: pedidos
```sql
CREATE TABLE ms_pedidos.pedidos (
    id_pedido SERIAL PRIMARY KEY,
    id_usuario INTEGER NOT NULL,
    total NUMERIC(10,2) NOT NULL,
    estado VARCHAR(50) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabla: detalle_pedidos
```sql
CREATE TABLE ms_pedidos.detalle_pedidos (
    id_detalle SERIAL PRIMARY KEY,
    id_pedido INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL,
    FOREIGN KEY (id_pedido) REFERENCES ms_pedidos.pedidos(id_pedido)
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

- **Domain (Núcleo)**: Contiene la lógica de negocio pura
  - `Pedido` y `DetallePedido`: Modelos de dominio
  - Repositorios: Puertos (interfaces)
  - `PedidoService`: Lógica de negocio con transacciones

- **Infrastructure (Adaptadores)**: Implementaciones concretas
  - **Persistence**: Adaptador para base de datos (JPA/PostgreSQL)
  - **REST**: Adaptador para API HTTP
  - **Config**: Configuraciones del framework

## Características Especiales

### Transaccionalidad
El servicio garantiza que las operaciones de pedidos y detalles se ejecuten en transacciones atómicas.

### Cálculo Automático
El total del pedido se calcula automáticamente sumando los subtotales de todos los detalles.

### Eliminación en Cascada
Al eliminar un pedido, se eliminan automáticamente todos sus detalles.

## Integración con otros Microservicios

Este microservicio se integra con:
- **Usuarios** (ms_autenticacion_usuarios): Validación de usuarios
- **Productos** (ms_productos): Información de productos en detalles

## Licencia
MIT
