# 🗄️ Guía de Separación de Schemas en Supabase

## 📋 Objetivo

Separar los microservicios de **Categorías** y **Productos** en schemas independientes en Supabase, manteniendo las relaciones de Foreign Key entre ellos.

## 🎯 Arquitectura Resultante

```
Supabase Database
├── ms_categorias (Schema)
│   └── categorias (Tabla)
│       ├── id_categoria (PK)
│       ├── nombre
│       ├── descripcion
│       └── activo
│
└── ms_productos (Schema)
    └── productos (Tabla)
        ├── id_producto (PK)
        ├── nombre
        ├── precio
        ├── stock
        ├── id_categoria (FK → ms_categorias.categorias)
        └── activo
```

## 🚀 Pasos para Implementar

### 1. Ejecutar el Script SQL en Supabase

1. Abre tu proyecto en [Supabase](https://app.supabase.com)
2. Ve a **SQL Editor**
3. Copia y pega el contenido de `supabase_schemas_migration.sql`
4. Ejecuta el script

### 2. Verificar la Creación

El script creará automáticamente:
- ✅ Schema `ms_categorias` con la tabla `categorias`
- ✅ Schema `ms_productos` con la tabla `productos`
- ✅ Foreign Key cruzando schemas: `productos.id_categoria → categorias.id_categoria`
- ✅ Índices para optimizar consultas
- ✅ Restricciones de integridad referencial

### 3. Migrar Datos Existentes (Opcional)

Si ya tienes datos en `ms_productos_cat`, descomenta las líneas de migración en el script:

```sql
-- Migrar categorías
INSERT INTO ms_categorias.categorias (id_categoria, nombre, descripcion, activo)
SELECT id_categoria, nombre, descripcion, activo 
FROM ms_productos_cat.categorias;

-- Migrar productos
INSERT INTO ms_productos.productos (...)
SELECT ...
FROM ms_productos_cat.productos;
```

## 🔗 Ventajas de Schemas Separados

### ✅ Para Microservicios

1. **Separación lógica clara**: Cada MS tiene su propio schema
2. **Independencia**: Puedes hacer backup/restore de cada schema por separado
3. **Permisos granulares**: Diferentes roles pueden tener acceso solo a su schema
4. **Escalabilidad**: Facilita migrar cada schema a una BD separada en el futuro

### ✅ Manteniendo la Relación

- La FK `productos.id_categoria → ms_categorias.categorias(id_categoria)` funciona **perfectamente entre schemas**
- PostgreSQL (Supabase) soporta FKs cross-schema nativamente
- La integridad referencial se mantiene:
  - No puedes eliminar una categoría si tiene productos asociados
  - Las actualizaciones se propagan automáticamente

## 📝 Actualizar Configuración de los Microservicios

### Ms-Categorias

Actualizar en `application.properties`:
```properties
# Cambiar el schema
spring.jpa.properties.hibernate.default_schema=ms_categorias
```

Actualizar en `CategoriaEntity.java`:
```java
@Table(name = "categorias", schema = "ms_categorias")
```

### Ms-Productos

Actualizar en `application.properties`:
```properties
# Cambiar el schema
spring.jpa.properties.hibernate.default_schema=ms_productos
```

Actualizar en `ProductoEntity.java`:
```java
@Table(name = "productos", schema = "ms_productos")
```

## 🔍 Verificar que Funciona

### Desde SQL Editor en Supabase:

```sql
-- Ver todas las categorías
SELECT * FROM ms_categorias.categorias;

-- Ver todos los productos
SELECT * FROM ms_productos.productos;

-- Ver productos con su categoría (JOIN cross-schema)
SELECT 
    p.nombre AS producto,
    p.precio,
    c.nombre AS categoria
FROM ms_productos.productos p
INNER JOIN ms_categorias.categorias c 
    ON p.id_categoria = c.id_categoria;
```

## 🔐 Configurar Permisos (Opcional)

Si quieres dar acceso diferenciado a cada microservicio:

```sql
-- Crear roles específicos
CREATE ROLE ms_categorias_role;
CREATE ROLE ms_productos_role;

-- Dar permisos solo al schema correspondiente
GRANT USAGE ON SCHEMA ms_categorias TO ms_categorias_role;
GRANT ALL ON ALL TABLES IN SCHEMA ms_categorias TO ms_categorias_role;

GRANT USAGE ON SCHEMA ms_productos TO ms_productos_role;
GRANT ALL ON ALL TABLES IN SCHEMA ms_productos TO ms_productos_role;

-- El MS de Productos necesita READ en categorías (para validar FK)
GRANT SELECT ON ms_categorias.categorias TO ms_productos_role;
```

## 🎯 Resultado Final

Después de implementar esto:

1. **Ms-Categorias** solo accede a `ms_categorias.categorias`
2. **Ms-Productos** solo accede a `ms_productos.productos`
3. La relación FK se mantiene funcionando entre schemas
4. Cada microservicio es verdaderamente independiente
5. Puedes desplegar, escalar y mantener cada uno por separado

## 🚨 Importante

- **NO** elimines el schema `ms_productos_cat` hasta migrar todos los datos
- **PRUEBA** primero en un ambiente de desarrollo
- **VERIFICA** que las FKs funcionen correctamente con algunos registros de prueba

## 📚 Próximos Pasos

1. ✅ Ejecutar el script SQL en Supabase
2. ✅ Actualizar las entidades JPA de ambos microservicios
3. ✅ Actualizar `application.properties` de ambos MS
4. ✅ Probar las operaciones CRUD
5. ✅ Verificar que la FK funciona (intentar crear un producto con categoría inexistente)

---

**Con esto, tendrás una separación real de microservicios a nivel de base de datos** 🎉

