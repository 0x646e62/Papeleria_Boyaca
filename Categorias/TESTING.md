# 📦 Guía de Pruebas - API Categorías

## 🧪 Ejemplos de Prueba para Categorías

### 1. Crear Categoría

```bash
curl -X POST http://localhost:8081/api/categorias \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuadernos",
    "descripcion": "Cuadernos de diferentes tipos y tamaños"
  }'
```

**Respuesta esperada:**
```json
{
  "idCategoria": 1,
  "nombre": "Cuadernos",
  "descripcion": "Cuadernos de diferentes tipos y tamaños",
  "activo": true
}
```

### 2. Listar Todas las Categorías

```bash
curl http://localhost:8081/api/categorias
```

### 3. Obtener Categoría por ID

```bash
curl http://localhost:8081/api/categorias/1
```

### 4. Listar Solo Categorías Activas

```bash
curl http://localhost:8081/api/categorias/activas
```

### 5. Actualizar Categoría

```bash
curl -X PUT http://localhost:8081/api/categorias/1 \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuadernos Premium",
    "descripcion": "Cuadernos de alta calidad",
    "activo": true
  }'
```

### 6. Eliminar Categoría

```bash
curl -X DELETE http://localhost:8081/api/categorias/1
```

## 📝 Ejemplos de Categorías para Crear

### Categoría 1: Cuadernos
```json
{
  "nombre": "Cuadernos",
  "descripcion": "Cuadernos de diferentes tipos y tamaños"
}
```

### Categoría 2: Útiles de Escritura
```json
{
  "nombre": "Útiles de Escritura",
  "descripcion": "Bolígrafos, lápices, marcadores"
}
```

### Categoría 3: Papel
```json
{
  "nombre": "Papel y Hojas",
  "descripcion": "Resmas, hojas sueltas, papel especial"
}
```

### Categoría 4: Archivadores
```json
{
  "nombre": "Archivadores",
  "descripcion": "Carpetas, organizadores y archivadores"
}
```

### Categoría 5: Material Escolar
```json
{
  "nombre": "Material Escolar",
  "descripcion": "Útiles para estudiantes"
}
```

## 🔄 Flujo de Prueba Completo

### Paso 1: Crear varias categorías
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

### Paso 2: Listar todas las categorías
```bash
curl http://localhost:8081/api/categorias
```

### Paso 3: Actualizar una categoría
```bash
curl -X PUT http://localhost:8081/api/categorias/1 \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuadernos y Libretas",
    "descripcion": "Cuadernos, libretas y agendas",
    "activo": true
  }'
```

### Paso 4: Desactivar una categoría
```bash
curl -X PUT http://localhost:8081/api/categorias/2 \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Útiles de Escritura",
    "descripcion": "Bolígrafos, lápices, marcadores",
    "activo": false
  }'
```

### Paso 5: Listar solo activas
```bash
curl http://localhost:8081/api/categorias/activas
```

## 🎯 Validaciones Implementadas

### En el Backend:
- ✅ El campo `activo` se establece en `true` automáticamente al crear
- ✅ Validación de existencia antes de actualizar o eliminar
- ✅ Manejo de errores con mensajes descriptivos

### Campos Requeridos:
- `nombre` ✓

### Campos Opcionales:
- `descripcion`

## 📊 Casos de Prueba desde Swagger UI

1. Abre `http://localhost:8081/swagger-ui.html`
2. Busca la sección **"Categorías"**
3. Haz clic en cada endpoint para ver:
   - Descripción completa
   - Parámetros requeridos
   - Ejemplos de JSON
   - Códigos de respuesta posibles

### Endpoints Disponibles en Swagger:

1. **POST /api/categorias** - Crear categoría
2. **GET /api/categorias** - Listar todas
3. **GET /api/categorias/{id}** - Obtener por ID
4. **GET /api/categorias/activas** - Solo activas
5. **PUT /api/categorias/{id}** - Actualizar
6. **DELETE /api/categorias/{id}** - Eliminar

## 🐛 Solución de Problemas

### Error 404 al crear categoría
**Causa**: El servidor no está ejecutándose  
**Solución**: Ejecuta `./mvnw spring-boot:run`

### Error al actualizar categoría inexistente
**Comportamiento**: Retorna error 500 con mensaje "Categoría no encontrada con ID: X"  
**Solución**: Verifica que el ID existe con GET /api/categorias

### Categoría no aparece en listado de activas
**Causa**: El campo `activo` está en `false`  
**Solución**: Actualizar la categoría y establecer `activo: true`

## 📈 Métricas de Prueba

Para verificar que todo funciona:

1. ✅ Crear al menos 5 categorías diferentes
2. ✅ Actualizar información de al menos 2 categorías
3. ✅ Desactivar al menos 1 categoría
4. ✅ Consultar solo categorías activas
5. ✅ Eliminar 1 categoría

---

**Nota**: Todos estos ejemplos están documentados en Swagger UI de forma interactiva
