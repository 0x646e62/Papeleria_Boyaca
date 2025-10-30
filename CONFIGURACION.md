# Microservicio Pedidos

## Configuración

- **Puerto:** 8083
- **Schema PostgreSQL:** ms_pedidos
- **Base de datos:** Supabase PostgreSQL

## Arquitectura Hexagonal

### Domain Layer
- `Pedido`: Modelo de dominio para pedidos
- `DetallePedido`: Modelo de dominio para detalles de pedido
- `PedidoRepository`: Puerto del repositorio de pedidos
- `DetallePedidoRepository`: Puerto del repositorio de detalles
- `PedidoService`: Lógica de negocio

### Infrastructure Layer
- `PedidoEntity`: Entidad JPA para pedidos
- `DetallePedidoEntity`: Entidad JPA para detalles de pedido
- `PedidoJpaRepository`: Repositorio Spring Data JPA
- `DetallePedidoJpaRepository`: Repositorio Spring Data JPA
- `PedidoRepositoryImpl`: Adaptador del repositorio
- `DetallePedidoRepositoryImpl`: Adaptador del repositorio
- `PedidoController`: API REST

## Estados del Pedido

- PENDIENTE
- PROCESANDO
- ENVIADO
- ENTREGADO
- CANCELADO

## Endpoints

- `GET /api/pedidos` - Listar todos los pedidos
- `GET /api/pedidos/{id}` - Obtener pedido por ID
- `POST /api/pedidos` - Crear nuevo pedido
- `PUT /api/pedidos/{id}` - Actualizar pedido
- `DELETE /api/pedidos/{id}` - Eliminar pedido
- `GET /api/pedidos/cliente/{clienteId}` - Buscar pedidos por cliente
- `GET /api/pedidos/estado/{estado}` - Buscar pedidos por estado
- `PUT /api/pedidos/{id}/estado` - Cambiar estado del pedido
- `GET /api/pedidos/{id}/detalles` - Obtener detalles de un pedido

## Swagger UI

http://localhost:8083/swagger-ui.html
