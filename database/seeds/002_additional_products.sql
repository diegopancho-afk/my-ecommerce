-- ============================================================================
-- PRODUCTOS ADICIONALES PARA CATEGORÍAS
-- ============================================================================
-- Este script agrega más productos de ejemplo para las diferentes categorías
-- ============================================================================

-- Obtener IDs de categorías para las relaciones
DO $$
DECLARE
    cat_barras_corrugadas UUID;
    cat_barras_lisas UUID;
    cat_vigas_ipe UUID;
    cat_vigas_ipn UUID;
    cat_angulos UUID;
    cat_alambron UUID;
    cat_mallas UUID;
    cat_planchas UUID;
    planta_aloag UUID;
    planta_milagro UUID;
BEGIN
    -- Obtener IDs de categorías
    SELECT id INTO cat_barras_corrugadas FROM categorias WHERE slug = 'barras-corrugadas';
    SELECT id INTO cat_barras_lisas FROM categorias WHERE slug = 'barras-lisas';
    SELECT id INTO cat_vigas_ipe FROM categorias WHERE slug = 'vigas-ipe';
    SELECT id INTO cat_vigas_ipn FROM categorias WHERE slug = 'vigas-ipn';
    SELECT id INTO cat_angulos FROM categorias WHERE slug = 'angulos';
    SELECT id INTO cat_alambron FROM categorias WHERE slug = 'alambron';
    SELECT id INTO cat_mallas FROM categorias WHERE slug = 'mallas';
    SELECT id INTO cat_planchas FROM categorias WHERE slug = 'planchas-laminas';
    
    -- Obtener IDs de plantas
    SELECT id INTO planta_aloag FROM plantas_produccion WHERE codigo = 'ALO';
    SELECT id INTO planta_milagro FROM plantas_produccion WHERE codigo = 'MIL';

    -- ============================================================================
    -- MÁS PRODUCTOS DE BARRAS CORRUGADAS
    -- ============================================================================
    
    INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, peso_unitario_kg, unidad_medida, precio_base, moneda, es_bajo_pedido, activo, destacado, nuevo) VALUES
    (cat_barras_corrugadas, 'BAR-14MM-12M', 'Barra Corrugada 14mm x 12m', 'Barra de acero corrugado de 14mm de diámetro y 12 metros de longitud, ideal para estructuras de hormigón armado', 14.5, 'barra'::unidad_medida, 18.50, 'USD', false, true, true, false),
    (cat_barras_corrugadas, 'BAR-18MM-12M', 'Barra Corrugada 18mm x 12m', 'Barra de acero corrugado de 18mm de diámetro y 12 metros de longitud, para elementos estructurales principales', 23.8, 'barra'::unidad_medida, 28.75, 'USD', false, true, false, false),
    (cat_barras_corrugadas, 'BAR-20MM-12M', 'Barra Corrugada 20mm x 12m', 'Barra de acero corrugado de 20mm de diámetro y 12 metros de longitud, para vigas y columnas principales', 29.6, 'barra'::unidad_medida, 35.20, 'USD', false, true, false, true),
    (cat_barras_corrugadas, 'BAR-22MM-12M', 'Barra Corrugada 22mm x 12m', 'Barra de acero corrugado de 22mm de diámetro y 12 metros de longitud, para estructuras de gran envergadura', 35.8, 'barra'::unidad_medida, 42.15, 'USD', false, true, false, false),
    (cat_barras_corrugadas, 'BAR-25MM-12M', 'Barra Corrugada 25mm x 12m', 'Barra de acero corrugado de 25mm de diámetro y 12 metros de longitud, para elementos estructurales críticos', 46.2, 'barra'::unidad_medida, 53.80, 'USD', false, true, true, false);

    -- ============================================================================
    -- MÁS PRODUCTOS DE BARRAS LISAS
    -- ============================================================================
    
    INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, peso_unitario_kg, unidad_medida, precio_base, moneda, es_bajo_pedido, activo, destacado, nuevo) VALUES
    (cat_barras_lisas, 'BAR-LIS-12MM', 'Barra Lisa 12mm x 6m', 'Barra de acero de superficie lisa de 12mm de diámetro y 6 metros de longitud, para refuerzos secundarios', 5.3, 'barra'::unidad_medida, 12.45, 'USD', false, true, false, false),
    (cat_barras_lisas, 'BAR-LIS-14MM', 'Barra Lisa 14mm x 6m', 'Barra de acero de superficie lisa de 14mm de diámetro y 6 metros de longitud, para estructuras ligeras', 7.2, 'barra'::unidad_medida, 15.80, 'USD', false, true, false, false),
    (cat_barras_lisas, 'BAR-LIS-16MM', 'Barra Lisa 16mm x 6m', 'Barra de acero de superficie lisa de 16mm de diámetro y 6 metros de longitud, para elementos estructurales', 9.5, 'barra'::unidad_medida, 19.25, 'USD', false, true, true, false);

    -- ============================================================================
    -- PRODUCTOS DE VIGAS IPE
    -- ============================================================================
    
    INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, peso_unitario_kg, unidad_medida, precio_base, moneda, es_bajo_pedido, activo, destacado, nuevo) VALUES
    (cat_vigas_ipe, 'IPE-100', 'Viga IPE 100', 'Viga de perfil I europeo IPE 100, ideal para estructuras de carga media', 8.1, 'kg'::unidad_medida, 1.85, 'USD', false, true, true, false),
    (cat_vigas_ipe, 'IPE-120', 'Viga IPE 120', 'Viga de perfil I europeo IPE 120, para estructuras de carga media-alta', 10.4, 'kg'::unidad_medida, 2.15, 'USD', false, true, false, false),
    (cat_vigas_ipe, 'IPE-140', 'Viga IPE 140', 'Viga de perfil I europeo IPE 140, para estructuras de carga alta', 12.9, 'kg'::unidad_medida, 2.45, 'USD', false, true, false, true),
    (cat_vigas_ipe, 'IPE-160', 'Viga IPE 160', 'Viga de perfil I europeo IPE 160, para estructuras de gran envergadura', 15.8, 'kg'::unidad_medida, 2.85, 'USD', false, true, true, false),
    (cat_vigas_ipe, 'IPE-180', 'Viga IPE 180', 'Viga de perfil I europeo IPE 180, para estructuras de carga muy alta', 18.8, 'kg'::unidad_medida, 3.25, 'USD', false, true, false, false),
    (cat_vigas_ipe, 'IPE-200', 'Viga IPE 200', 'Viga de perfil I europeo IPE 200, para estructuras de carga extrema', 22.4, 'kg'::unidad_medida, 3.65, 'USD', false, true, false, false);

    -- ============================================================================
    -- PRODUCTOS DE VIGAS IPN
    -- ============================================================================
    
    INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, peso_unitario_kg, unidad_medida, precio_base, moneda, es_bajo_pedido, activo, destacado, nuevo) VALUES
    (cat_vigas_ipn, 'IPN-100', 'Viga IPN 100', 'Viga de perfil I normal IPN 100, para estructuras de carga media', 8.1, 'kg'::unidad_medida, 1.75, 'USD', false, true, false, false),
    (cat_vigas_ipn, 'IPN-120', 'Viga IPN 120', 'Viga de perfil I normal IPN 120, para estructuras de carga media-alta', 10.4, 'kg'::unidad_medida, 2.05, 'USD', false, true, true, false),
    (cat_vigas_ipn, 'IPN-140', 'Viga IPN 140', 'Viga de perfil I normal IPN 140, para estructuras de carga alta', 12.9, 'kg'::unidad_medida, 2.35, 'USD', false, true, false, false),
    (cat_vigas_ipn, 'IPN-160', 'Viga IPN 160', 'Viga de perfil I normal IPN 160, para estructuras de gran envergadura', 15.8, 'kg'::unidad_medida, 2.75, 'USD', false, true, false, true);

    -- ============================================================================
    -- PRODUCTOS DE ÁNGULOS
    -- ============================================================================
    
    INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, peso_unitario_kg, unidad_medida, precio_base, moneda, es_bajo_pedido, activo, destacado, nuevo) VALUES
    (cat_angulos, 'ANG-25x25x3', 'Ángulo 25x25x3mm', 'Ángulo de acero L 25x25x3mm, para estructuras ligeras y herrajes', 1.12, 'kg'::unidad_medida, 2.25, 'USD', false, true, false, false),
    (cat_angulos, 'ANG-30x30x3', 'Ángulo 30x30x3mm', 'Ángulo de acero L 30x30x3mm, para estructuras de carga media', 1.36, 'kg'::unidad_medida, 2.45, 'USD', false, true, true, false),
    (cat_angulos, 'ANG-40x40x4', 'Ángulo 40x40x4mm', 'Ángulo de acero L 40x40x4mm, para estructuras de carga alta', 2.42, 'kg'::unidad_medida, 2.85, 'USD', false, true, false, false),
    (cat_angulos, 'ANG-50x50x5', 'Ángulo 50x50x5mm', 'Ángulo de acero L 50x50x5mm, para estructuras de gran resistencia', 3.77, 'kg'::unidad_medida, 3.25, 'USD', false, true, false, true);

    -- ============================================================================
    -- PRODUCTOS DE ALAMBRÓN
    -- ============================================================================
    
    INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, peso_unitario_kg, unidad_medida, precio_base, moneda, es_bajo_pedido, activo, destacado, nuevo) VALUES
    (cat_alambron, 'ALAM-6MM', 'Alambrón 6mm', 'Alambrón de acero de 6mm de diámetro en rollos, para construcción y manufactura', 0.222, 'kg'::unidad_medida, 1.15, 'USD', false, true, false, false),
    (cat_alambron, 'ALAM-8MM', 'Alambrón 8mm', 'Alambrón de acero de 8mm de diámetro en rollos, para refuerzos y estructuras', 0.395, 'kg'::unidad_medida, 1.25, 'USD', false, true, true, false),
    (cat_alambron, 'ALAM-10MM', 'Alambrón 10mm', 'Alambrón de acero de 10mm de diámetro en rollos, para estructuras de carga', 0.617, 'kg'::unidad_medida, 1.35, 'USD', false, true, false, false),
    (cat_alambron, 'ALAM-12MM', 'Alambrón 12mm', 'Alambrón de acero de 12mm de diámetro en rollos, para elementos estructurales', 0.888, 'kg'::unidad_medida, 1.45, 'USD', false, true, false, true);

    -- ============================================================================
    -- PRODUCTOS DE MALLAS ELECTROSOLDADAS
    -- ============================================================================
    
    INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, peso_unitario_kg, unidad_medida, precio_base, moneda, es_bajo_pedido, activo, destacado, nuevo) VALUES
    (cat_mallas, 'MALLA-10x10-150x150', 'Malla 10x10 - 150x150', 'Malla electrosoldada de 10mm de diámetro, malla 150x150mm, para losas de hormigón', 2.5, 'm2'::unidad_medida, 8.50, 'USD', false, true, true, false),
    (cat_mallas, 'MALLA-8x8-200x200', 'Malla 8x8 - 200x200', 'Malla electrosoldada de 8mm de diámetro, malla 200x200mm, para pavimentos', 2.0, 'm2'::unidad_medida, 7.25, 'USD', false, true, false, false),
    (cat_mallas, 'MALLA-12x12-100x100', 'Malla 12x12 - 100x100', 'Malla electrosoldada de 12mm de diámetro, malla 100x100mm, para estructuras pesadas', 3.2, 'm2'::unidad_medida, 10.75, 'USD', false, true, false, true);

    -- ============================================================================
    -- PRODUCTOS DE PLANCHAS Y LÁMINAS
    -- ============================================================================
    
    INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, peso_unitario_kg, unidad_medida, precio_base, moneda, es_bajo_pedido, activo, destacado, nuevo) VALUES
    (cat_planchas, 'PLAN-3MM-1x2M', 'Plancha 3mm - 1x2m', 'Plancha de acero de 3mm de espesor, dimensiones 1x2 metros, para estructuras ligeras', 47.1, 'kg'::unidad_medida, 1.85, 'USD', false, true, false, false),
    (cat_planchas, 'PLAN-5MM-1x2M', 'Plancha 5mm - 1x2m', 'Plancha de acero de 5mm de espesor, dimensiones 1x2 metros, para estructuras de carga media', 78.5, 'kg'::unidad_medida, 1.95, 'USD', false, true, true, false),
    (cat_planchas, 'PLAN-8MM-1x2M', 'Plancha 8mm - 1x2m', 'Plancha de acero de 8mm de espesor, dimensiones 1x2 metros, para estructuras de carga alta', 125.6, 'kg'::unidad_medida, 2.05, 'USD', false, true, false, false),
    (cat_planchas, 'LAM-1MM-1x2M', 'Lámina 1mm - 1x2m', 'Lámina de acero de 1mm de espesor, dimensiones 1x2 metros, para revestimientos', 15.7, 'kg'::unidad_medida, 1.65, 'USD', false, true, false, true);

    -- ============================================================================
    -- INVENTARIOS PARA LOS NUEVOS PRODUCTOS
    -- ============================================================================
    
    -- Inventarios para barras corrugadas adicionales
    INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion) VALUES
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-14MM-12M'), planta_aloag, 150, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-14MM-12M'), planta_milagro, 200, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-18MM-12M'), planta_aloag, 120, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-18MM-12M'), planta_milagro, 180, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-20MM-12M'), planta_aloag, 100, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-20MM-12M'), planta_milagro, 150, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-22MM-12M'), planta_aloag, 80, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-22MM-12M'), planta_milagro, 120, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-25MM-12M'), planta_aloag, 60, 0, 'barra'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'BAR-25MM-12M'), planta_milagro, 100, 0, 'barra'::unidad_medida, NOW());

    -- Inventarios para vigas IPE
    INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion) VALUES
    ((SELECT id FROM productos WHERE codigo_producto = 'IPE-100'), planta_aloag, 500, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'IPE-120'), planta_aloag, 400, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'IPE-140'), planta_aloag, 350, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'IPE-160'), planta_aloag, 300, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'IPE-180'), planta_aloag, 250, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'IPE-200'), planta_aloag, 200, 0, 'kg'::unidad_medida, NOW());

    -- Inventarios para vigas IPN
    INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion) VALUES
    ((SELECT id FROM productos WHERE codigo_producto = 'IPN-100'), planta_milagro, 450, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'IPN-120'), planta_milagro, 380, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'IPN-140'), planta_milagro, 320, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'IPN-160'), planta_milagro, 280, 0, 'kg'::unidad_medida, NOW());

    -- Inventarios para ángulos
    INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion) VALUES
    ((SELECT id FROM productos WHERE codigo_producto = 'ANG-25x25x3'), planta_aloag, 800, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'ANG-30x30x3'), planta_aloag, 700, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'ANG-40x40x4'), planta_aloag, 600, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'ANG-50x50x5'), planta_aloag, 500, 0, 'kg'::unidad_medida, NOW());

    -- Inventarios para alambrón
    INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion) VALUES
    ((SELECT id FROM productos WHERE codigo_producto = 'ALAM-6MM'), planta_milagro, 1000, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'ALAM-8MM'), planta_milagro, 900, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'ALAM-10MM'), planta_milagro, 800, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'ALAM-12MM'), planta_milagro, 700, 0, 'kg'::unidad_medida, NOW());

    -- Inventarios para mallas
    INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion) VALUES
    ((SELECT id FROM productos WHERE codigo_producto = 'MALLA-10x10-150x150'), planta_aloag, 200, 0, 'm2'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'MALLA-8x8-200x200'), planta_aloag, 250, 0, 'm2'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'MALLA-12x12-100x100'), planta_aloag, 150, 0, 'm2'::unidad_medida, NOW());

    -- Inventarios para planchas
    INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion) VALUES
    ((SELECT id FROM productos WHERE codigo_producto = 'PLAN-3MM-1x2M'), planta_milagro, 300, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'PLAN-5MM-1x2M'), planta_milagro, 250, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'PLAN-8MM-1x2M'), planta_milagro, 200, 0, 'kg'::unidad_medida, NOW()),
    ((SELECT id FROM productos WHERE codigo_producto = 'LAM-1MM-1x2M'), planta_milagro, 400, 0, 'kg'::unidad_medida, NOW());

END $$;
