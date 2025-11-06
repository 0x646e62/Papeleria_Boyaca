-- ================================================
-- SCRIPT DE BASE DE DATOS PARA MICROSERVICIO DE PRODUCTOS
-- Base de datos: Supabase PostgreSQL
-- Fecha: 2025-11-05
-- ================================================

-- Crear el schema para el microservicio de productos
CREATE SCHEMA IF NOT EXISTS ms_productos;

-- Configurar el search_path para usar el schema
SET search_path TO ms_productos, public;

-- ================================================
-- TABLA: productos
-- Descripción: Almacena la información de los productos de la papelería
-- ================================================
CREATE TABLE IF NOT EXISTS ms_productos.productos (
    id_producto SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) DEFAULT 0.00,  -- 0.00 = precio por definir
    stock INTEGER DEFAULT -1,           -- -1 = sin control de stock (ilimitado)
    imagen_url VARCHAR(500),
    id_categoria INTEGER NOT NULL,
    activo BOOLEAN DEFAULT TRUE NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Índices para mejorar rendimiento
    CONSTRAINT productos_nombre_check CHECK (nombre <> ''),
    CONSTRAINT productos_precio_check CHECK (precio >= 0),
    CONSTRAINT productos_stock_check CHECK (stock >= -1)
);

-- ================================================
-- ÍNDICES
-- ================================================
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON ms_productos.productos(id_categoria);
CREATE INDEX IF NOT EXISTS idx_productos_activo ON ms_productos.productos(activo);
CREATE INDEX IF NOT EXISTS idx_productos_nombre ON ms_productos.productos(nombre);
CREATE INDEX IF NOT EXISTS idx_productos_categoria_activo ON ms_productos.productos(id_categoria, activo);

-- ================================================
-- COMENTARIOS
-- ================================================
COMMENT ON TABLE ms_productos.productos IS 'Tabla de productos de la papelería';
COMMENT ON COLUMN ms_productos.productos.id_producto IS 'Identificador único del producto';
COMMENT ON COLUMN ms_productos.productos.nombre IS 'Nombre del producto';
COMMENT ON COLUMN ms_productos.productos.descripcion IS 'Descripción detallada del producto';
COMMENT ON COLUMN ms_productos.productos.precio IS 'Precio del producto (0.00 = precio por definir)';
COMMENT ON COLUMN ms_productos.productos.stock IS 'Cantidad en stock (-1 = sin control de stock/ilimitado, >= 0 = con control)';
COMMENT ON COLUMN ms_productos.productos.imagen_url IS 'URL de la imagen del producto';
COMMENT ON COLUMN ms_productos.productos.id_categoria IS 'ID de la categoría a la que pertenece';
COMMENT ON COLUMN ms_productos.productos.activo IS 'Indica si el producto está activo en el sistema';
COMMENT ON COLUMN ms_productos.productos.fecha_creacion IS 'Fecha y hora de creación del producto';

-- ================================================
-- DATOS DE PRUEBA (OPCIONAL)
-- ================================================
-- Puedes descomentar estas líneas para insertar datos de prueba

/*
INSERT INTO ms_productos.productos (nombre, descripcion, precio, stock, id_categoria, activo) VALUES
('Cuaderno Norma 100 hojas', 'Cuaderno universitario con espiral de 100 hojas rayadas', 0.00, -1, 1, true),
('Lápiz Mirado #2', 'Lápiz de grafito #2 para escritura', 0.00, -1, 1, true),
('Borrador Pelikan', 'Borrador de nata blanco', 0.00, -1, 1, true),
('Regla 30cm', 'Regla de plástico transparente de 30cm', 0.00, -1, 1, true),
('Tijeras escolares', 'Tijeras de punta roma para uso escolar', 0.00, -1, 1, true);
*/

-- ================================================
-- FUNCIONES ÚTILES
-- ================================================

-- Función para actualizar precio de un producto
CREATE OR REPLACE FUNCTION ms_productos.actualizar_precio(
    p_id_producto INTEGER,
    p_nuevo_precio DECIMAL(10,2)
)
RETURNS void AS $$
BEGIN
    UPDATE ms_productos.productos
    SET precio = p_nuevo_precio
    WHERE id_producto = p_id_producto;
END;
$$ LANGUAGE plpgsql;

-- Función para actualizar stock de un producto
CREATE OR REPLACE FUNCTION ms_productos.actualizar_stock(
    p_id_producto INTEGER,
    p_nuevo_stock INTEGER
)
RETURNS void AS $$
BEGIN
    UPDATE ms_productos.productos
    SET stock = p_nuevo_stock
    WHERE id_producto = p_id_producto;
END;
$$ LANGUAGE plpgsql;

-- Función para verificar disponibilidad
CREATE OR REPLACE FUNCTION ms_productos.verificar_disponibilidad(
    p_id_producto INTEGER,
    p_cantidad INTEGER
)
RETURNS TABLE(
    disponible BOOLEAN,
    stock_actual INTEGER,
    controla_stock BOOLEAN,
    precio DECIMAL(10,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        CASE 
            WHEN p.stock = -1 THEN TRUE  -- Sin control de stock
            WHEN p.stock >= p_cantidad THEN TRUE
            ELSE FALSE
        END as disponible,
        p.stock as stock_actual,
        (p.stock >= 0) as controla_stock,
        p.precio
    FROM ms_productos.productos p
    WHERE p.id_producto = p_id_producto;
END;
$$ LANGUAGE plpgsql;

-- Función para descontar stock (útil para pedidos)
CREATE OR REPLACE FUNCTION ms_productos.descontar_stock(
    p_id_producto INTEGER,
    p_cantidad INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
    v_stock_actual INTEGER;
BEGIN
    -- Obtener stock actual
    SELECT stock INTO v_stock_actual
    FROM ms_productos.productos
    WHERE id_producto = p_id_producto;
    
    -- Si no controla stock (-1), siempre retorna true
    IF v_stock_actual = -1 THEN
        RETURN TRUE;
    END IF;
    
    -- Si no hay suficiente stock, retorna false
    IF v_stock_actual < p_cantidad THEN
        RETURN FALSE;
    END IF;
    
    -- Descontar stock
    UPDATE ms_productos.productos
    SET stock = stock - p_cantidad
    WHERE id_producto = p_id_producto;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- PERMISOS (Ajustar según tus necesidades)
-- ================================================
-- GRANT ALL PRIVILEGES ON SCHEMA ms_productos TO tu_usuario;
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ms_productos TO tu_usuario;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA ms_productos TO tu_usuario;

-- ================================================
-- QUERIES ÚTILES PARA ADMINISTRACIÓN
-- ================================================

-- Ver productos sin precio definido
-- SELECT * FROM ms_productos.productos WHERE precio = 0.00;

-- Ver productos con control de stock
-- SELECT * FROM ms_productos.productos WHERE stock >= 0;

-- Ver productos sin control de stock
-- SELECT * FROM ms_productos.productos WHERE stock = -1;

-- Actualizar precio masivamente por categoría
-- UPDATE ms_productos.productos SET precio = 5000.00 WHERE id_categoria = 1 AND precio = 0.00;

-- Activar control de stock para un producto
-- UPDATE ms_productos.productos SET stock = 100 WHERE id_producto = 1;

-- Desactivar control de stock para un producto
-- UPDATE ms_productos.productos SET stock = -1 WHERE id_producto = 1;

-- ================================================
-- FIN DEL SCRIPT
-- ================================================
