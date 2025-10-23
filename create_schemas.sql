-- ============================================
-- CREAR SCHEMAS SEPARADOS EN SUPABASE
-- Basado en estructura existente de Papelería Boyacá
-- ============================================

-- 1. CREAR SCHEMAS SEPARADOS
CREATE SCHEMA IF NOT EXISTS ms_categorias;
CREATE SCHEMA IF NOT EXISTS ms_productos;

-- 2. CREAR TABLA CATEGORIAS (basada en papeleria.categorias)
CREATE TABLE IF NOT EXISTS ms_categorias.categorias (
    id_categoria SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT true
);

-- 3. CREAR TABLA PRODUCTOS (basada en papeleria.productos)
CREATE TABLE IF NOT EXISTS ms_productos.productos (
    id_producto SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10, 2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    imagen_url VARCHAR(255),
    id_categoria INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- FOREIGN KEY ENTRE SCHEMAS
    CONSTRAINT fk_productos_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES ms_categorias.categorias(id_categoria)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- 4. CREAR ÍNDICES PARA OPTIMIZACIÓN
CREATE INDEX IF NOT EXISTS idx_categorias_activo ON ms_categorias.categorias(activo);
CREATE INDEX IF NOT EXISTS idx_categorias_nombre ON ms_categorias.categorias(nombre);
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON ms_productos.productos(id_categoria);
CREATE INDEX IF NOT EXISTS idx_productos_activo ON ms_productos.productos(activo);
CREATE INDEX IF NOT EXISTS idx_productos_nombre ON ms_productos.productos(nombre);
CREATE INDEX IF NOT EXISTS idx_productos_precio ON ms_productos.productos(precio);

-- 5. COMENTARIOS PARA DOCUMENTACIÓN
COMMENT ON SCHEMA ms_categorias IS 'Microservicio de Categorías - Papelería Boyacá';
COMMENT ON SCHEMA ms_productos IS 'Microservicio de Productos - Papelería Boyacá';
COMMENT ON TABLE ms_categorias.categorias IS 'Categorías de productos del catálogo';
COMMENT ON TABLE ms_productos.productos IS 'Productos del catálogo de la papelería';

-- 6. VERIFICAR CREACIÓN
SELECT
    schema_name,
    CASE
        WHEN schema_name = 'ms_categorias' THEN '✅ Schema de Categorías creado'
        WHEN schema_name = 'ms_productos' THEN '✅ Schema de Productos creado'
        ELSE schema_name
    END AS status
FROM information_schema.schemata
WHERE schema_name IN ('ms_categorias', 'ms_productos')
ORDER BY schema_name;

-- 7. VERIFICAR TABLAS CREADAS
SELECT
    table_schema,
    table_name,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = t.table_schema AND table_name = t.table_name) AS num_columns
FROM information_schema.tables t
WHERE table_schema IN ('ms_categorias', 'ms_productos')
ORDER BY table_schema, table_name;

-- 8. VERIFICAR FOREIGN KEY
SELECT
    tc.table_schema || '.' || tc.table_name AS tabla,
    kcu.column_name AS columna,
    ccu.table_schema || '.' || ccu.table_name AS referencia,
    ccu.column_name AS columna_referencia
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_schema = 'ms_productos';
