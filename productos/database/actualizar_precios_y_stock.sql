-- ================================================
-- SCRIPT DE ACTUALIZACIÓN DE PRECIOS Y STOCK
-- Para usar cuando tengas los precios definidos
-- ================================================

-- ================================================
-- 1. ACTUALIZAR PRECIOS INDIVIDUALES
-- ================================================

-- Actualizar precio de un producto específico
UPDATE ms_productos.productos 
SET precio = 15000.00 
WHERE id_producto = 1;

-- Actualizar precio usando el nombre del producto
UPDATE ms_productos.productos 
SET precio = 2500.00 
WHERE nombre = 'Lápiz Mirado #2';

-- ================================================
-- 2. ACTUALIZAR PRECIOS POR CATEGORÍA
-- ================================================

-- Actualizar precio de todos los productos de una categoría
UPDATE ms_productos.productos 
SET precio = 5000.00 
WHERE id_categoria = 102 -- ESCOLAR
  AND precio = 0.00; -- Solo los que no tienen precio

-- ================================================
-- 3. ACTUALIZAR STOCK INDIVIDUAL
-- ================================================

-- Activar control de stock para un producto
UPDATE ms_productos.productos 
SET stock = 50 
WHERE id_producto = 1;

-- Activar control de stock usando el nombre
UPDATE ms_productos.productos 
SET stock = 100 
WHERE nombre = 'Cuaderno Norma 100 hojas';

-- ================================================
-- 4. ACTUALIZAR STOCK MASIVAMENTE
-- ================================================

-- Activar control de stock para toda una categoría con stock inicial
UPDATE ms_productos.productos 
SET stock = 100 
WHERE id_categoria = 102 -- ESCOLAR
  AND stock = -1; -- Solo los que no tienen control

-- ================================================
-- 5. IMPORTACIÓN DESDE CSV (EJEMPLO)
-- ================================================

-- Si tienes un archivo CSV con precios, puedes crear una tabla temporal
CREATE TEMP TABLE temp_precios (
    referencia VARCHAR(255),
    precio_nuevo DECIMAL(10,2)
);

-- Luego importar el CSV (esto se hace desde la interfaz de Supabase o usando COPY)
-- COPY temp_precios FROM '/path/to/precios.csv' DELIMITER ',' CSV HEADER;

-- Actualizar los precios usando la tabla temporal
UPDATE ms_productos.productos p
SET precio = tp.precio_nuevo
FROM temp_precios tp
WHERE p.nombre = tp.referencia
  OR p.descripcion = tp.referencia;

-- Limpiar tabla temporal
DROP TABLE IF EXISTS temp_precios;

-- ================================================
-- 6. EJEMPLOS DE ACTUALIZACIÓN POR LOTES
-- ================================================

-- Actualizar precios de productos escolares
UPDATE ms_productos.productos 
SET precio = CASE 
    WHEN nombre LIKE '%Cuaderno%' THEN 15000.00
    WHEN nombre LIKE '%Lápiz%' THEN 2000.00
    WHEN nombre LIKE '%Borrador%' THEN 1500.00
    WHEN nombre LIKE '%Regla%' THEN 3000.00
    ELSE precio
END
WHERE id_categoria = 102
  AND precio = 0.00;

-- ================================================
-- 7. CONSULTAS PARA VERIFICAR
-- ================================================

-- Ver productos sin precio
SELECT id_producto, nombre, precio, stock, activo
FROM ms_productos.productos
WHERE precio = 0.00
ORDER BY nombre;

-- Ver productos sin control de stock
SELECT id_producto, nombre, precio, stock, activo
FROM ms_productos.productos
WHERE stock = -1
ORDER BY nombre;

-- Contar productos por estado de precio y stock
SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN precio = 0.00 THEN 1 ELSE 0 END) as sin_precio,
    SUM(CASE WHEN precio > 0.00 THEN 1 ELSE 0 END) as con_precio,
    SUM(CASE WHEN stock = -1 THEN 1 ELSE 0 END) as sin_control_stock,
    SUM(CASE WHEN stock >= 0 THEN 1 ELSE 0 END) as con_control_stock
FROM ms_productos.productos;

-- Ver productos agrupados por categoría con información de precios
SELECT 
    id_categoria,
    COUNT(*) as total_productos,
    SUM(CASE WHEN precio = 0.00 THEN 1 ELSE 0 END) as sin_precio,
    SUM(CASE WHEN precio > 0.00 THEN 1 ELSE 0 END) as con_precio,
    AVG(CASE WHEN precio > 0 THEN precio ELSE NULL END) as precio_promedio
FROM ms_productos.productos
GROUP BY id_categoria
ORDER BY id_categoria;

-- ================================================
-- 8. FUNCIONES DE AYUDA PARA ACTUALIZACIÓN MASIVA
-- ================================================

-- Función para actualizar precios desde un JSON
CREATE OR REPLACE FUNCTION ms_productos.actualizar_precios_json(
    p_productos JSON
)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER := 0;
    v_producto JSON;
BEGIN
    FOR v_producto IN SELECT * FROM json_array_elements(p_productos)
    LOOP
        UPDATE ms_productos.productos
        SET precio = (v_producto->>'precio')::DECIMAL(10,2)
        WHERE id_producto = (v_producto->>'id_producto')::INTEGER;
        
        IF FOUND THEN
            v_count := v_count + 1;
        END IF;
    END LOOP;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- Ejemplo de uso de la función:
/*
SELECT ms_productos.actualizar_precios_json('[
    {"id_producto": 1, "precio": 15000.00},
    {"id_producto": 2, "precio": 2500.00},
    {"id_producto": 3, "precio": 1800.00}
]'::json);
*/

-- ================================================
-- 9. BACKUP ANTES DE ACTUALIZAR
-- ================================================

-- Crear tabla de respaldo antes de actualizar precios
CREATE TABLE IF NOT EXISTS ms_productos.productos_backup AS
SELECT * FROM ms_productos.productos;

-- Restaurar desde backup si algo sale mal
-- TRUNCATE ms_productos.productos;
-- INSERT INTO ms_productos.productos SELECT * FROM ms_productos.productos_backup;

-- ================================================
-- 10. SCRIPT DE VALIDACIÓN POST-ACTUALIZACIÓN
-- ================================================

-- Validar que no hay precios negativos
SELECT id_producto, nombre, precio
FROM ms_productos.productos
WHERE precio < 0;

-- Validar que no hay stock inválido
SELECT id_producto, nombre, stock
FROM ms_productos.productos
WHERE stock < -1;

-- Ver productos listos para vender (con precio y stock)
SELECT id_producto, nombre, precio, stock, activo
FROM ms_productos.productos
WHERE precio > 0
  AND (stock > 0 OR stock = -1)
  AND activo = true
ORDER BY nombre;

-- ================================================
-- FIN DEL SCRIPT
-- ================================================
