# 📚 Documentación de APIs - Papelería Boyacá

## 🌐 Configuración Base

**API Gateway:** `http://localhost:8080/api`

Todas las peticiones pasan por el API Gateway que rutea a los microservicios correspondientes.

## 🔐 Autenticación

### Login
**Endpoint:** `POST /auth/login`

**Request:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "rol": "ADMIN",
  "email": "usuario@ejemplo.com"
}
```

**Headers requeridos en peticiones autenticadas:**
```
Authorization: Bearer {token}
```

---

## 👥 Usuarios

### Listar Usuarios
**Endpoint:** `GET /usuarios`  
**Auth:** Requerida  

**Response:**
```json
[
  {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "idRol": 1,
    "activo": true,
    "fechaCreacion": "2025-01-15T10:30:00"
  }
]
```

### Obtener Usuario
**Endpoint:** `GET /usuarios/{id}`  
**Auth:** Requerida  

### Crear Usuario
**Endpoint:** `POST /usuarios`  
**Auth:** Requerida (ADMIN)  

**Request:**
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@ejemplo.com",
  "contrasena": "password123",
  "idRol": 2,
  "activo": true
}
```

### Actualizar Usuario
**Endpoint:** `PUT /usuarios/{id}`  
**Auth:** Requerida (ADMIN)  

**Request:** (mismo formato que crear)

### Eliminar Usuario
**Endpoint:** `DELETE /usuarios/{id}`  
**Auth:** Requerida (ADMIN)  

---

## 🎭 Roles

### Listar Roles
**Endpoint:** `GET /roles`  
**Auth:** Requerida  

**Response:**
```json
[
  {
    "id": 1,
    "nombre": "ADMIN",
    "descripcion": "Administrador del sistema",
    "activo": true
  }
]
```

### Crear Rol
**Endpoint:** `POST /roles`  
**Auth:** Requerida (ADMIN)  

**Request:**
```json
{
  "nombre": "VENDEDOR",
  "descripcion": "Rol de vendedor"
}
```

### Actualizar Rol
**Endpoint:** `PUT /roles/{id}`  
**Auth:** Requerida (ADMIN)  

**Request:**
```json
{
  "nombre": "VENDEDOR",
  "descripcion": "Vendedor actualizado",
  "activo": true
}
```

---

## 📁 Categorías

### Listar Categorías Activas (Público)
**Endpoint:** `GET /categorias/activas`  
**Auth:** No requerida  

**Response:**
```json
[
  {
    "idCategoria": 1,
    "nombre": "Cuadernos",
    "descripcion": "Cuadernos de diferentes tipos",
    "activo": true
  }
]
```

### Listar Todas las Categorías
**Endpoint:** `GET /categorias`  
**Auth:** Requerida  

### Obtener Categoría
**Endpoint:** `GET /categorias/{id}`  
**Auth:** Requerida  

### Crear Categoría
**Endpoint:** `POST /categorias`  
**Auth:** Requerida (ADMIN)  

**Request:**
```json
{
  "nombre": "Cuadernos",
  "descripcion": "Cuadernos universitarios",
  "activo": true
}
```

### Actualizar Categoría
**Endpoint:** `PUT /categorias/{id}`  
**Auth:** Requerida (ADMIN)  

### Eliminar Categoría
**Endpoint:** `DELETE /categorias/{id}`  
**Auth:** Requerida (ADMIN)  

---

## 📦 Productos

### Listar Productos Activos (Público)
**Endpoint:** `GET /productos/activos`  
**Auth:** No requerida  

**Response:**
```json
[
  {
    "idProducto": 1,
    "nombre": "Cuaderno Norma 100 hojas",
    "descripcion": "Cuaderno universitario rayado",
    "precio": 15000.00,
    "stock": 50,
    "imagenUrl": "https://ejemplo.com/imagen.jpg",
    "idCategoria": 1,
    "activo": true,
    "fechaCreacion": "2025-01-15T10:30:00"
  }
]
```

### Listar Productos Activos por Categoría
**Endpoint:** `GET /productos/activos/categoria/{idCategoria}`  
**Auth:** No requerida  

### Listar Todos los Productos
**Endpoint:** `GET /productos`  
**Auth:** Requerida  

### Crear Producto
**Endpoint:** `POST /productos`  
**Auth:** Requerida (ADMIN)  

**Request:**
```json
{
  "nombre": "Cuaderno Norma 100 hojas",
  "descripcion": "Cuaderno universitario",
  "precio": 15000.00,
  "stock": 50,
  "imagenUrl": "https://ejemplo.com/imagen.jpg",
  "idCategoria": 1,
  "activo": true
}
```

### Actualizar Producto
**Endpoint:** `PUT /productos/{id}`  
**Auth:** Requerida (ADMIN)  

### Actualizar Precio
**Endpoint:** `PATCH /productos/{id}/precio?precio={precio}`  
**Auth:** Requerida (ADMIN)  

### Actualizar Stock
**Endpoint:** `PATCH /productos/{id}/stock?stock={stock}`  
**Auth:** Requerida (ADMIN)  

### Verificar Disponibilidad
**Endpoint:** `GET /productos/{id}/disponibilidad?cantidad={cantidad}`  
**Auth:** Requerida  

**Response:**
```json
{
  "disponible": true,
  "stockActual": 50
}
```

---

## 🛒 Pedidos

### Crear Pedido
**Endpoint:** `POST /pedidos`  
**Auth:** Requerida  

**Request:**
```json
{
  "idUsuario": 1,
  "detalles": [
    {
      "idProducto": 1,
      "cantidad": 2,
      "precioUnitario": 15000.00
    }
  ]
}
```

**Response:**
```json
{
  "idPedido": 1,
  "idUsuario": 1,
  "total": 30000.00,
  "estado": "PENDIENTE",
  "activo": true,
  "fechaCreacion": "2025-01-15T10:30:00",
  "detalles": [...]
}
```

### Obtener Pedido
**Endpoint:** `GET /pedidos/{id}`  
**Auth:** Requerida  

### Listar Todos los Pedidos
**Endpoint:** `GET /pedidos`  
**Auth:** Requerida (ADMIN)  

### Listar Pedidos por Usuario
**Endpoint:** `GET /pedidos/usuario/{idUsuario}`  
**Auth:** Requerida  

### Listar Pedidos por Estado
**Endpoint:** `GET /pedidos/estado/{estado}`  
**Auth:** Requerida (ADMIN)  

**Estados válidos:** `PENDIENTE`, `PROCESANDO`, `ENVIADO`, `ENTREGADO`, `CANCELADO`

### Actualizar Estado del Pedido
**Endpoint:** `PATCH /pedidos/{id}/estado?estado={estado}`  
**Auth:** Requerida (ADMIN)  

### Cancelar Pedido
**Endpoint:** `PATCH /pedidos/{id}/cancelar`  
**Auth:** Requerida  

### Eliminar Pedido
**Endpoint:** `DELETE /pedidos/{id}`  
**Auth:** Requerida (ADMIN)  

---

## 📍 Direcciones de Envío

### Crear Dirección
**Endpoint:** `POST /direcciones-envio`  
**Auth:** Requerida  

**Request:**
```json
{
  "idUsuario": 1,
  "direccion": "Calle 123 #45-67",
  "ciudad": "Tunja",
  "pais": "Colombia",
  "codigoPostal": "150001",
  "activo": true
}
```

**Response:**
```json
{
  "idDireccion": 1,
  "idUsuario": 1,
  "direccion": "Calle 123 #45-67",
  "ciudad": "Tunja",
  "pais": "Colombia",
  "codigoPostal": "150001",
  "activo": true
}
```

### Actualizar Dirección
**Endpoint:** `PUT /direcciones-envio/{id}`  
**Auth:** Requerida  

### Obtener Dirección
**Endpoint:** `GET /direcciones-envio/{id}`  
**Auth:** Requerida  

### Listar Todas las Direcciones
**Endpoint:** `GET /direcciones-envio`  
**Auth:** Requerida (ADMIN)  

### Listar Direcciones por Usuario
**Endpoint:** `GET /direcciones-envio/usuario/{idUsuario}`  
**Auth:** Requerida  

### Listar Direcciones Activas
**Endpoint:** `GET /direcciones-envio/activas`  
**Auth:** Requerida (ADMIN)  

### Listar Direcciones Activas por Usuario
**Endpoint:** `GET /direcciones-envio/usuario/{idUsuario}/activas?activo=true`  
**Auth:** Requerida  

### Eliminar Dirección
**Endpoint:** `DELETE /direcciones-envio/{id}`  
**Auth:** Requerida  

---

## 🔒 Permisos por Rol

### ADMIN
- ✅ Acceso completo a todos los endpoints
- ✅ CRUD de usuarios, roles, categorías, productos
- ✅ Gestión de todos los pedidos

### CLIENTE
- ✅ Ver categorías y productos activos (público)
- ✅ Crear y gestionar sus propios pedidos
- ✅ Gestionar sus direcciones de envío
- ❌ No puede modificar productos, categorías o usuarios

---

## 📝 Notas Importantes

1. **Todos los campos en español:** Tanto backend como frontend usan nomenclatura en español
2. **JWT Token:** Se debe incluir en el header `Authorization: Bearer {token}` para endpoints protegidos
3. **CORS:** Manejado únicamente por el API Gateway
4. **Endpoints públicos:** 
   - `GET /categorias/activas`
   - `GET /productos/activos`
   - `GET /productos/activos/categoria/{id}`
   - `POST /auth/login`

5. **Formato de fechas:** ISO 8601 (`2025-01-15T10:30:00`)
6. **Moneda:** Pesos colombianos (sin símbolo, valores numéricos)

