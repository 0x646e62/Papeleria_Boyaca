-- ============================================
-- Script para Separar Schemas en Supabase
-- Microservicios: Categorías y Productos
-- ============================================

-- 1. CREAR SCHEMAS SEPARADOS
-- ============================================

CREATE SCHEMA IF NOT EXISTS ms_categorias;
CREATE SCHEMA IF NOT EXISTS ms_productos;

-- 2. CREAR TABLA DE CATEGORÍAS (ms_categorias)
-- ============================================

CREATE TABLE IF NOT EXISTS ms_categorias.categorias (
    id_categoria SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para categorías
CREATE INDEX IF NOT EXISTS idx_categorias_activo ON ms_categorias.categorias(activo);
CREATE INDEX IF NOT EXISTS idx_categorias_nombre ON ms_categorias.categorias(nombre);

-- 3. CREAR TABLA DE PRODUCTOS (ms_productos)
-- ============================================

CREATE TABLE IF NOT EXISTS ms_productos.productos (
    id_producto SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10, 2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    imagen_url VARCHAR(500),
    id_categoria INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT true,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- FOREIGN KEY CRUZANDO SCHEMAS
    CONSTRAINT fk_productos_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES ms_categorias.categorias(id_categoria)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- Índices para productos
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON ms_productos.productos(id_categoria);
CREATE INDEX IF NOT EXISTS idx_productos_activo ON ms_productos.productos(activo);
CREATE INDEX IF NOT EXISTS idx_productos_nombre ON ms_productos.productos(nombre);

-- 4. COMENTARIOS PARA DOCUMENTACIÓN
-- ============================================

COMMENT ON SCHEMA ms_categorias IS 'Schema para el microservicio de Categorías';
COMMENT ON SCHEMA ms_productos IS 'Schema para el microservicio de Productos';

COMMENT ON TABLE ms_categorias.categorias IS 'Tabla de categorías de productos';
COMMENT ON TABLE ms_productos.productos IS 'Tabla de productos del catálogo';

-- 5. MIGRAR DATOS EXISTENTES (SI LOS HAY)
-- ============================================
-- Solo ejecuta esto si ya tienes datos en ms_productos_cat

-- Migrar categorías
-- INSERT INTO ms_categorias.categorias (id_categoria, nombre, descripcion, activo)
-- SELECT id_categoria, nombre, descripcion, activo
-- FROM ms_productos_cat.categorias;

-- Migrar productos
-- INSERT INTO ms_productos.productos (id_producto, nombre, descripcion, precio, stock, imagen_url, id_categoria, activo, fecha_creacion)
-- SELECT id_producto, nombre, descripcion, precio, stock, imagen_url, id_categoria, activo, fecha_creacion
-- FROM ms_productos_cat.productos;

-- 6. VERIFICAR LA ESTRUCTURA
-- ============================================

-- Ver tablas en ms_categorias
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'ms_categorias';

-- Ver tablas en ms_productos
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'ms_productos';

-- Ver la FK entre schemas
SELECT
    tc.constraint_name,
    tc.table_schema,
    tc.table_name,
    kcu.column_name,
    ccu.table_schema AS foreign_table_schema,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_schema = 'ms_productos';

