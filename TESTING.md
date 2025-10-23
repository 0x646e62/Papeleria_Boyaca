# 📦 Guía de Pruebas - API Productos

## 🧪 Ejemplos de Prueba para Productos

### 1. Crear Producto

```bash
curl -X POST http://localhost:8081/api/productos \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuaderno Norma 100 Hojas",
    "descripcion": "Cuaderno cuadriculado con espiral metálico",
    "precio": 5000.00,
    "stock": 50,
    "imagenUrl": "https://example.com/cuaderno-norma.jpg",
    "idCategoria": 1
  }'
```

**Respuesta esperada:**
```json
{
  "idProducto": 1,
  "nombre": "Cuaderno Norma 100 Hojas",
  "descripcion": "Cuaderno cuadriculado con espiral metálico",
  "precio": 5000.00,
  "stock": 50,
  "imagenUrl": "https://example.com/cuaderno-norma.jpg",
  "idCategoria": 1,
  "activo": true,
  "fechaCreacion": "2025-10-23T10:30:00"
}
```

### 2. Listar Todos los Productos

```bash
curl http://localhost:8081/api/productos
```

### 3. Obtener Producto por ID

```bash
curl http://localhost:8081/api/productos/1
```

### 4. Listar Productos por Categoría

```bash
curl http://localhost:8081/api/productos/categoria/1
```

### 5. Listar Solo Productos Activos

```bash
curl http://localhost:8081/api/productos/activos
```

### 6. Actualizar Producto

```bash
curl -X PUT http://localhost:8081/api/productos/1 \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuaderno Norma 100 Hojas - Oferta",
    "descripcion": "Cuaderno cuadriculado con espiral metálico",
    "precio": 4500.00,
    "stock": 50,
    "imagenUrl": "https://example.com/cuaderno-norma.jpg",
    "idCategoria": 1,
    "activo": true
  }'
```

### 7. Actualizar Stock (Incrementar)

```bash
# Agregar 20 unidades al stock
curl -X PATCH "http://localhost:8081/api/productos/1/stock?cantidad=20"
```

### 8. Actualizar Stock (Decrementar)

```bash
# Quitar 5 unidades del stock
curl -X PATCH "http://localhost:8081/api/productos/1/stock?cantidad=-5"
```

### 9. Eliminar Producto

```bash
curl -X DELETE http://localhost:8081/api/productos/1
```

## 📝 Ejemplos de Productos para Crear

### Producto 1: Bolígrafo BIC Azul
```json
{
  "nombre": "Bolígrafo BIC Cristal Azul",
  "descripcion": "Bolígrafo de punta fina, tinta azul",
  "precio": 1500.00,
  "stock": 200,
  "imagenUrl": "https://example.com/boligrafo-bic.jpg",
  "idCategoria": 2
}
```

### Producto 2: Resma de Papel
```json
{
  "nombre": "Resma Papel Bond Carta 500 Hojas",
  "descripcion": "Papel bond blanco tamaño carta, 75g",
  "precio": 12000.00,
  "stock": 30,
  "imagenUrl": "https://example.com/resma-papel.jpg",
  "idCategoria": 3
}
```

### Producto 3: Marcadores
```json
{
  "nombre": "Marcadores Sharpie Set x12",
  "descripcion": "Set de 12 marcadores permanentes de colores",
  "precio": 25000.00,
  "stock": 15,
  "imagenUrl": "https://example.com/marcadores-sharpie.jpg",
  "idCategoria": 2
}
```

### Producto 4: Carpeta
```json
{
  "nombre": "Carpeta Argollada A4",
  "descripcion": "Carpeta de 3 argollas, tamaño oficio",
  "precio": 8000.00,
  "stock": 40,
  "imagenUrl": "https://example.com/carpeta-argollada.jpg",
  "idCategoria": 4
}
```

## 🔄 Flujo de Prueba Completo

### Paso 1: Crear Categorías
```bash
# Categoría 1: Cuadernos
curl -X POST http://localhost:8081/api/categorias \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Cuadernos", "descripcion": "Cuadernos de diferentes tipos"}'

# Categoría 2: Escritura
curl -X POST http://localhost:8081/api/categorias \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Útiles de Escritura", "descripcion": "Bolígrafos, lápices, marcadores"}'

# Categoría 3: Papel
curl -X POST http://localhost:8081/api/categorias \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Papel y Hojas", "descripcion": "Resmas, hojas sueltas"}'

# Categoría 4: Archivadores
curl -X POST http://localhost:8081/api/categorias \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Archivadores", "descripcion": "Carpetas y organizadores"}'
```

### Paso 2: Crear Productos
```bash
# Producto 1
curl -X POST http://localhost:8081/api/productos \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuaderno Norma 100 Hojas",
    "descripcion": "Cuaderno cuadriculado",
    "precio": 5000,
    "stock": 50,
    "idCategoria": 1
  }'

# Producto 2
curl -X POST http://localhost:8081/api/productos \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Bolígrafo BIC Azul",
    "descripcion": "Bolígrafo punta fina",
    "precio": 1500,
    "stock": 200,
    "idCategoria": 2
  }'
```

### Paso 3: Consultar Productos por Categoría
```bash
# Ver productos de la categoría "Cuadernos" (id: 1)
curl http://localhost:8081/api/productos/categoria/1
```

### Paso 4: Actualizar Stock (Simular Venta)
```bash
# Se vendieron 3 cuadernos, restar del stock
curl -X PATCH "http://localhost:8081/api/productos/1/stock?cantidad=-3"
```

### Paso 5: Actualizar Stock (Recibir Inventario)
```bash
# Llegaron 100 bolígrafos nuevos
curl -X PATCH "http://localhost:8081/api/productos/2/stock?cantidad=100"
```

## 🎯 Validaciones Implementadas

### En el Backend:
- ✅ El campo `activo` se establece en `true` automáticamente al crear
- ✅ La `fechaCreacion` se establece automáticamente al crear
- ✅ Validación de existencia antes de actualizar o eliminar
- ✅ El stock puede incrementarse o decrementarse con valores positivos/negativos

### Campos Requeridos:
- `nombre` ✓
- `precio` ✓
- `stock` ✓
- `idCategoria` ✓

### Campos Opcionales:
- `descripcion`
- `imagenUrl`

## 📊 Casos de Prueba desde Swagger UI

1. Abre `http://localhost:8081/swagger-ui.html`
2. Busca la sección **"Productos"**
3. Haz clic en cada endpoint para ver:
   - Descripción completa
   - Parámetros requeridos
   - Ejemplos de JSON
   - Códigos de respuesta posibles

### Endpoints Disponibles en Swagger:

1. **POST /api/productos** - Crear producto
2. **GET /api/productos** - Listar todos
3. **GET /api/productos/{id}** - Obtener por ID
4. **GET /api/productos/categoria/{idCategoria}** - Filtrar por categoría
5. **GET /api/productos/activos** - Solo activos
6. **PUT /api/productos/{id}** - Actualizar completo
7. **PATCH /api/productos/{id}/stock** - Actualizar solo stock
8. **DELETE /api/productos/{id}** - Eliminar

## 🐛 Solución de Problemas

### Error 404 al crear producto
**Causa**: La categoría con el `idCategoria` especificado no existe  
**Solución**: Crear primero la categoría o usar un `idCategoria` existente

### Error al actualizar stock con valor negativo
**Comportamiento**: Resta el valor del stock actual  
**Ejemplo**: Si stock es 50 y envías cantidad=-10, el nuevo stock será 40

### Producto no aparece en listado de activos
**Causa**: El campo `activo` está en `false`  
**Solución**: Actualizar el producto y establecer `activo: true`

## 📈 Métricas de Prueba

Para verificar que todo funciona:

1. ✅ Crear al menos 3 categorías
2. ✅ Crear al menos 5 productos distribuidos en diferentes categorías
3. ✅ Actualizar el stock de al menos 2 productos
4. ✅ Consultar productos por categoría
5. ✅ Consultar solo productos activos
6. ✅ Actualizar información de un producto
7. ✅ Eliminar un producto

---

**Nota**: Todos estos ejemplos están documentados en Swagger UI de forma interactiva

