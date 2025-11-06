-- ================================================
-- SCRIPT DE IMPORTACIÓN DESDE CSV
-- Para importar productos desde tus archivos CSV
-- ================================================

-- Paso 1: Crear tabla temporal con la estructura de tu CSV
CREATE TEMP TABLE temp_productos_csv (
    categoria VARCHAR(255),
    subcategoria VARCHAR(255),
    referencia VARCHAR(255),
    descripcion TEXT,
    empaque VARCHAR(100),
    unidades_por_empaque DECIMAL(10,2),
    unidad_medida VARCHAR(50),
    tipo_vida VARCHAR(50),
    comision DECIMAL(10,2),
    estado VARCHAR(20)
);

-- Paso 2: Importar el CSV
-- Esto se hace desde la interfaz de Supabase:
-- 1. Ve a SQL Editor
-- 2. Usa la opción "Import CSV" 
-- 3. Selecciona tu archivo CSV
-- O usa este comando si tienes acceso directo:
-- COPY temp_productos_csv FROM '/path/to/102_ESCOLAR_COMPLETO.csv' DELIMITER ',' CSV HEADER;

-- Paso 3: Crear una función para mapear categoría a ID
-- NOTA: Debes ajustar esto según tu tabla de categorías
CREATE OR REPLACE FUNCTION obtener_id_categoria(nombre_categoria TEXT)
RETURNS INTEGER AS $$
BEGIN
    RETURN CASE 
        WHEN nombre_categoria = 'ESCOLAR' THEN 102
        WHEN nombre_categoria = 'MANUALIDADES Y ARTE' THEN 103
        WHEN nombre_categoria = 'OFICINA' THEN 104
        WHEN nombre_categoria = 'INSTRUMENTOS MUSICALES  Y JUGUETES' THEN 105
        WHEN nombre_categoria = 'MUEBLES' THEN 106
        WHEN nombre_categoria = 'HIGIENE-ASEO' THEN 107
        WHEN nombre_categoria = 'ARRIENDOS Y SERVICIOS' THEN 108
        WHEN nombre_categoria = 'MATERIALES DE CONSTRUCCION' THEN 109
        WHEN nombre_categoria = 'BONOS ESCOLARES' THEN 110
        WHEN nombre_categoria = 'PAPELERIA' THEN 111
        ELSE 1 -- Categoría por defecto
    END;
END;
$$ LANGUAGE plpgsql;

-- Paso 4: Insertar productos desde la tabla temporal
INSERT INTO ms_productos.productos (
    nombre,
    descripcion,
    precio,
    stock,
    id_categoria,
    activo,
    fecha_creacion
)
SELECT 
    descripcion as nombre,
    CONCAT(
        'Empaque: ', empaque, 
        ' | Unidades por empaque: ', unidades_por_empaque,
        ' | Unidad: ', unidad_medida,
        CASE WHEN referencia IS NOT NULL AND referencia != '' 
             THEN ' | Ref: ' || referencia 
             ELSE '' 
        END
    ) as descripcion,
    0.00 as precio,  -- Precio por defecto
    -1 as stock,     -- Sin control de stock
    obtener_id_categoria(categoria) as id_categoria,
    (estado = 'ACTIVO') as activo,
    CURRENT_TIMESTAMP as fecha_creacion
FROM temp_productos_csv
WHERE descripcion IS NOT NULL 
  AND descripcion != '';

-- Paso 5: Verificar la importación
SELECT 
    COUNT(*) as total_importados,
    id_categoria,
    activo
FROM ms_productos.productos
WHERE fecha_creacion >= CURRENT_DATE
GROUP BY id_categoria, activo
ORDER BY id_categoria;

-- Paso 6: Limpiar tabla temporal
DROP TABLE IF EXISTS temp_productos_csv;
DROP FUNCTION IF EXISTS obtener_id_categoria;

-- ================================================
-- ALTERNATIVA: IMPORTAR MÚLTIPLES CSVs
-- ================================================

-- Para importar todos tus CSVs uno por uno:

-- 1. ESCOLAR (102)
CREATE TEMP TABLE temp_escolar AS SELECT * FROM temp_productos_csv WHERE false;
-- IMPORTAR CSV: 102_ESCOLAR_COMPLETO.csv
-- Luego ejecutar INSERT INTO ms_productos.productos...

-- 2. MANUALIDADES Y ARTE (103)
CREATE TEMP TABLE temp_manualidades AS SELECT * FROM temp_productos_csv WHERE false;
-- IMPORTAR CSV: 103_MANUALIDADES_Y_ARTE_COMPLETO.csv
-- Luego ejecutar INSERT INTO ms_productos.productos...

-- Y así sucesivamente...

-- ================================================
-- SCRIPT COMPLETO DE EJEMPLO (CON DATOS DE PRUEBA)
-- ================================================

-- Si quieres probar sin CSV, puedes insertar manualmente:
INSERT INTO ms_productos.productos (nombre, descripcion, precio, stock, id_categoria, activo) VALUES
-- Categoría ESCOLAR (102)
('SET DE LIMPIAPIPAS X100', 'Empaque: UNIDAD | Unidades por empaque: 1.0 | Unidad: UNIDAD', 0.00, -1, 103, true),
('CLIP DE MADERA AH ROYAL PAC2393-4514', 'Empaque: UNIDAD | Unidades por empaque: 1.0 | Unidad: UNIDAD', 0.00, -1, 103, true),
('PAQUETE OJOS MOVILES', 'Empaque: UNIDAD | Unidades por empaque: 1.0 | Unidad: UNIDAD', 0.00, -1, 103, true),
('CINTA FLORATEX VERDE', 'Empaque: UNIDAD | Unidades por empaque: 1.0 | Unidad: UNIDAD', 0.00, -1, 103, true),
('PAQUETE TARJETA BLANCA/CREMA *100', 'Empaque: UNIDAD | Unidades por empaque: 1.0 | Unidad: UNIDAD', 0.00, -1, 103, true);

-- Verificar inserción
SELECT * FROM ms_productos.productos ORDER BY id_producto DESC LIMIT 5;

-- ================================================
-- VALIDACIÓN POST-IMPORTACIÓN
-- ================================================

-- Contar productos por categoría
SELECT 
    id_categoria,
    COUNT(*) as total_productos,
    SUM(CASE WHEN activo = true THEN 1 ELSE 0 END) as activos,
    SUM(CASE WHEN activo = false THEN 1 ELSE 0 END) as inactivos
FROM ms_productos.productos
GROUP BY id_categoria
ORDER BY id_categoria;

-- Ver primeros productos de cada categoría
SELECT DISTINCT ON (id_categoria)
    id_categoria,
    id_producto,
    nombre,
    precio,
    stock,
    activo
FROM ms_productos.productos
ORDER BY id_categoria, id_producto;

-- Productos con problemas (sin nombre o categoría inválida)
SELECT *
FROM ms_productos.productos
WHERE nombre IS NULL 
   OR nombre = ''
   OR id_categoria IS NULL;

-- ================================================
-- CORRECCIÓN DE ERRORES COMUNES
-- ================================================

-- Si algunos productos no se importaron correctamente:

-- Eliminar productos duplicados (mantener el más reciente)
DELETE FROM ms_productos.productos a
USING ms_productos.productos b
WHERE a.id_producto < b.id_producto
  AND a.nombre = b.nombre
  AND a.id_categoria = b.id_categoria;

-- Actualizar productos sin categoría
UPDATE ms_productos.productos
SET id_categoria = 1
WHERE id_categoria IS NULL;

-- Activar todos los productos importados
UPDATE ms_productos.productos
SET activo = true
WHERE fecha_creacion >= CURRENT_DATE;

-- ================================================
-- FIN DEL SCRIPT
-- ================================================
