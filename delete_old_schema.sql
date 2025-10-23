-- ============================================
-- ELIMINAR SCHEMA ANTIGUO: ms_productos_categorias
-- ⚠️ IMPORTANTE: Solo ejecuta esto DESPUÉS de:
-- 1. Crear los nuevos schemas (ms_categorias y ms_productos)
-- 2. Migrar todos los datos si los necesitas
-- 3. Verificar que todo funciona correctamente
-- ============================================

-- OPCIÓN 1: Eliminar TODO el schema con sus tablas (RECOMENDADO)
-- ============================================
DROP SCHEMA IF EXISTS ms_productos_categorias CASCADE;

-- OPCIÓN 2: Eliminar solo las tablas primero (más cauteloso)
-- ============================================
-- DROP TABLE IF EXISTS ms_productos_categorias.productos CASCADE;
-- DROP TABLE IF EXISTS ms_productos_categorias.categorias CASCADE;
-- DROP SCHEMA IF EXISTS ms_productos_categorias;

-- VERIFICAR QUE SE ELIMINÓ
-- ============================================
SELECT
    CASE
        WHEN NOT EXISTS (
            SELECT 1 FROM information_schema.schemata
            WHERE schema_name = 'ms_productos_categorias'
        ) THEN '✅ Schema ms_productos_categorias eliminado correctamente'
        ELSE '⚠️ Schema ms_productos_categorias aún existe'
    END AS status;

-- Ver schemas que quedan
SELECT schema_name
FROM information_schema.schemata
WHERE schema_name LIKE 'ms_%'
ORDER BY schema_name;

