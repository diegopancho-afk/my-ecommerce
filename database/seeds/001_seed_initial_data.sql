-- ============================================================================
-- SEED: Datos iniciales para E-commerce de ADELCA
-- Descripción: Pobla datos básicos necesarios para el funcionamiento inicial
-- ============================================================================

-- ============================================================================
-- PLANTAS DE PRODUCCIÓN DE ADELCA
-- ============================================================================

INSERT INTO plantas_produccion (nombre, codigo, provincia, ciudad, direccion, telefono, email, capacidad_produccion_ton, atiende_retiros, horario_atencion, activo) VALUES
('Planta Alóag', 'ALO', 'Pichincha', 'Mejía', 'Panamericana Sur Km 30, Alóag', '02-2307-300', 'aloag@adelca.com', 30000, true, 'Lunes a Viernes: 8:00 - 17:00, Sábados: 8:00 - 13:00', true),
('Planta Milagro', 'MIL', 'Guayas', 'Milagro', 'Km 2 vía Milagro-Mariscal Sucre', '04-2970-200', 'milagro@adelca.com', 25000, true, 'Lunes a Viernes: 8:00 - 17:00, Sábados: 8:00 - 13:00', true);

-- ============================================================================
-- OFICINAS COMERCIALES
-- ============================================================================

INSERT INTO oficinas_comerciales (nombre, codigo, provincia, ciudad, direccion, telefono, email, atiende_retiros, horario_atencion, activo) VALUES
('Oficina Quito Norte', 'QUI-N', 'Pichincha', 'Quito', 'Av. 6 de Diciembre N34-340 y Av. República', '02-3814-800', 'quitonorte@adelca.com', false, 'Lunes a Viernes: 8:00 - 17:30', true),
('Oficina Guayaquil', 'GYE', 'Guayas', 'Guayaquil', 'Av. Francisco de Orellana, Edificio Centro Empresarial Las Cámaras', '04-2630-700', 'guayaquil@adelca.com', false, 'Lunes a Viernes: 8:00 - 17:30', true),
('Oficina Cuenca', 'CUE', 'Azuay', 'Cuenca', 'Av. González Suárez y Av. Paucarbamba', '07-4051-200', 'cuenca@adelca.com', false, 'Lunes a Viernes: 8:00 - 17:30', true),
('Oficina Ambato', 'AMB', 'Tungurahua', 'Ambato', 'Av. Indoamérica y Los Chasquis', '03-2824-500', 'ambato@adelca.com', false, 'Lunes a Viernes: 8:00 - 17:30', true),
('Oficina Manta', 'MAN', 'Manabí', 'Manta', 'Av. 4 de Noviembre y Calle 15', '05-2622-800', 'manta@adelca.com', false, 'Lunes a Viernes: 8:00 - 17:30', true),
('Oficina Machala', 'MAC', 'El Oro', 'Machala', 'Av. 25 de Junio y Buenavista', '07-2933-400', 'machala@adelca.com', false, 'Lunes a Viernes: 8:00 - 17:30', true);

-- ============================================================================
-- CENTROS DE ACOPIO
-- ============================================================================

INSERT INTO centros_acopio (nombre, codigo, provincia, ciudad, direccion, telefono, tipo_material_aceptado, horario, activo) VALUES
('Centro de Acopio Durán - Desguace de Buques', 'DUR', 'Guayas', 'Durán', 'Puerto Marítimo de Durán', '04-2815-600', ARRAY['buques', 'chatarra', 'acero'], 'Lunes a Viernes: 7:00 - 16:00', true),
('Centro de Acopio Quito', 'CAQ', 'Pichincha', 'Quito', 'Panamericana Sur Km 12', '02-2689-400', ARRAY['chatarra', 'acero'], 'Lunes a Sábado: 8:00 - 17:00', true),
('Centro de Acopio Guayaquil', 'CAG', 'Guayas', 'Guayaquil', 'Vía Daule Km 8.5', '04-2145-300', ARRAY['chatarra', 'acero'], 'Lunes a Sábado: 8:00 - 17:00', true),
('Centro de Acopio Cuenca', 'CAC', 'Azuay', 'Cuenca', 'Vía a Misicata Km 3', '07-2881-200', ARRAY['chatarra', 'acero'], 'Lunes a Viernes: 8:00 - 16:00', true);

-- ============================================================================
-- CATEGORÍAS DE PRODUCTOS
-- ============================================================================

-- Categorías principales
INSERT INTO categorias (nombre, slug, descripcion, parent_id, orden, activo) VALUES
('Barras y Varillas', 'barras-varillas', 'Barras de acero corrugado y liso para construcción', NULL, 1, true),
('Perfiles', 'perfiles', 'Perfiles estructurales de acero', NULL, 2, true),
('Alambrón', 'alambron', 'Alambrón de acero en rollos', NULL, 3, true),
('Mallas Electrosoldadas', 'mallas', 'Mallas electrosoldadas para construcción', NULL, 4, true),
('Planchas y Láminas', 'planchas-laminas', 'Planchas y láminas de acero', NULL, 5, true),
('Accesorios', 'accesorios', 'Accesorios y complementos para construcción', NULL, 6, true);

-- Subcategorías de Barras y Varillas
INSERT INTO categorias (nombre, slug, descripcion, parent_id, orden, activo)
SELECT 'Barras Corrugadas', 'barras-corrugadas', 'Barras de acero con corrugaciones para mejor adherencia', id, 1, true
FROM categorias WHERE slug = 'barras-varillas'
UNION ALL
SELECT 'Barras Lisas', 'barras-lisas', 'Barras de acero de superficie lisa', id, 2, true
FROM categorias WHERE slug = 'barras-varillas'
UNION ALL
SELECT 'Varillas para Hormigón', 'varillas-hormigon', 'Varillas especiales para refuerzo de hormigón', id, 3, true
FROM categorias WHERE slug = 'barras-varillas';

-- Subcategorías de Perfiles
INSERT INTO categorias (nombre, slug, descripcion, parent_id, orden, activo)
SELECT 'Vigas IPE', 'vigas-ipe', 'Vigas de perfil I europeo', id, 1, true
FROM categorias WHERE slug = 'perfiles'
UNION ALL
SELECT 'Vigas IPN', 'vigas-ipn', 'Vigas de perfil I normal', id, 2, true
FROM categorias WHERE slug = 'perfiles'
UNION ALL
SELECT 'Ángulos', 'angulos', 'Perfiles en L de diferentes medidas', id, 3, true
FROM categorias WHERE slug = 'perfiles'
UNION ALL
SELECT 'Canales U', 'canales-u', 'Perfiles en U para estructuras', id, 4, true
FROM categorias WHERE slug = 'perfiles'
UNION ALL
SELECT 'Tubos Estructurales', 'tubos-estructurales', 'Tubos de acero para estructuras', id, 5, true
FROM categorias WHERE slug = 'perfiles';

-- ============================================================================
-- CONFIGURACIÓN DE IMPUESTOS
-- ============================================================================

INSERT INTO configuracion_impuestos (nombre, porcentaje, activo, fecha_inicio) VALUES
('IVA', 12.00, true, '2024-01-01'),
('IVA 0%', 0.00, true, '2024-01-01');

-- ============================================================================
-- ZONAS DE ENVÍO
-- ============================================================================

INSERT INTO zonas_envio (nombre, provincias, tarifa_base, tarifa_por_kg, tiempo_entrega_dias, activo) VALUES
('Zona Norte - Quito y alrededores', ARRAY['Pichincha', 'Imbabura', 'Carchi'], 25.00, 0.05, 2, true),
('Zona Centro - Sierra Central', ARRAY['Cotopaxi', 'Tungurahua', 'Chimborazo', 'Bolívar'], 30.00, 0.06, 3, true),
('Zona Sur - Cuenca y alrededores', ARRAY['Azuay', 'Cañar', 'Loja', 'Zamora Chinchipe'], 35.00, 0.07, 4, true),
('Zona Costa Norte', ARRAY['Esmeraldas', 'Manabí'], 30.00, 0.06, 3, true),
('Zona Costa Centro', ARRAY['Guayas', 'Santa Elena', 'Los Ríos'], 25.00, 0.05, 2, true),
('Zona Costa Sur', ARRAY['El Oro'], 35.00, 0.07, 4, true),
('Zona Oriente', ARRAY['Sucumbíos', 'Napo', 'Orellana', 'Pastaza', 'Morona Santiago'], 50.00, 0.10, 5, true);

-- ============================================================================
-- CONFIGURACIÓN DEL SISTEMA
-- ============================================================================

INSERT INTO configuracion_sistema (clave, valor, tipo, descripcion) VALUES
('moneda_base', 'USD', 'string', 'Moneda principal del sistema'),
('email_contacto', 'contacto@adelca.com', 'string', 'Email de contacto principal'),
('telefono_contacto', '1800-ADELCA', 'string', 'Teléfono de contacto principal'),
('dias_vigencia_cotizacion', '30', 'number', 'Días de vigencia de cotizaciones'),
('stock_minimo_alerta', '100', 'number', 'Cantidad mínima de stock para alertas'),
('descuento_maximo_porcentaje', '15', 'number', 'Descuento máximo permitido sin aprobación'),
('iva_porcentaje', '12', 'number', 'Porcentaje de IVA actual'),
('peso_maximo_envio_kg', '30000', 'number', 'Peso máximo por envío en kg'),
('monto_minimo_compra', '50', 'number', 'Monto mínimo de compra en USD'),
('habilitar_ventas_credito', 'true', 'boolean', 'Permitir ventas a crédito'),
('habilitar_cotizaciones', 'true', 'boolean', 'Permitir generación de cotizaciones'),
('url_sitio_web', 'https://www.adelca.com', 'string', 'URL del sitio web de Adelca');

-- ============================================================================
-- PRODUCTOS DE EJEMPLO
-- ============================================================================

-- Obtener IDs de categorías para las relaciones
DO $$
DECLARE
    cat_barras_corrugadas UUID;
    cat_barras_lisas UUID;
    planta_aloag UUID;
    planta_milagro UUID;
BEGIN
    -- Obtener IDs de categorías
    SELECT id INTO cat_barras_corrugadas FROM categorias WHERE slug = 'barras-corrugadas';
    SELECT id INTO cat_barras_lisas FROM categorias WHERE slug = 'barras-lisas';
    
    -- Obtener IDs de plantas
    SELECT id INTO planta_aloag FROM plantas_produccion WHERE codigo = 'ALO';
    SELECT id INTO planta_milagro FROM plantas_produccion WHERE codigo = 'MIL';
    
    -- Insertar productos de ejemplo
    IF cat_barras_corrugadas IS NOT NULL THEN
        INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, descripcion_tecnica, peso_unitario_kg, unidad_medida, precio_base, activo, destacado)
        VALUES
        (cat_barras_corrugadas, 'BAR-8MM-6M', 'Barra Corrugada 8mm x 6m', 'Barra de acero corrugado de 8mm de diámetro y 6 metros de longitud', 'Acero grado 60, según norma ASTM A706', 2.96, 'barra'::unidad_medida, 4.50, true, true),
        (cat_barras_corrugadas, 'BAR-10MM-6M', 'Barra Corrugada 10mm x 6m', 'Barra de acero corrugado de 10mm de diámetro y 6 metros de longitud', 'Acero grado 60, según norma ASTM A706', 4.63, 'barra'::unidad_medida, 7.00, true, true),
        (cat_barras_corrugadas, 'BAR-12MM-12M', 'Barra Corrugada 12mm x 12m', 'Barra de acero corrugado de 12mm de diámetro y 12 metros de longitud', 'Acero grado 60, según norma ASTM A706', 13.33, 'barra'::unidad_medida, 20.00, true, true),
        (cat_barras_corrugadas, 'BAR-16MM-12M', 'Barra Corrugada 16mm x 12m', 'Barra de acero corrugado de 16mm de diámetro y 12 metros de longitud', 'Acero grado 60, según norma ASTM A706', 23.70, 'barra'::unidad_medida, 35.50, true, false);
        
        -- Insertar especificaciones técnicas
        INSERT INTO especificaciones_tecnicas (producto_id, norma_tecnica, grado_acero, diametro, longitud, resistencia, acabado)
        SELECT id, 'ASTM A706 / NTE INEN 2415', 'Grado 60', '8mm', '6m', '420 MPa', 'Corrugado'
        FROM productos WHERE codigo_producto = 'BAR-8MM-6M'
        UNION ALL
        SELECT id, 'ASTM A706 / NTE INEN 2415', 'Grado 60', '10mm', '6m', '420 MPa', 'Corrugado'
        FROM productos WHERE codigo_producto = 'BAR-10MM-6M'
        UNION ALL
        SELECT id, 'ASTM A706 / NTE INEN 2415', 'Grado 60', '12mm', '12m', '420 MPa', 'Corrugado'
        FROM productos WHERE codigo_producto = 'BAR-12MM-12M'
        UNION ALL
        SELECT id, 'ASTM A706 / NTE INEN 2415', 'Grado 60', '16mm', '12m', '420 MPa', 'Corrugado'
        FROM productos WHERE codigo_producto = 'BAR-16MM-12M';
        
        -- Insertar inventario inicial
        INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion)
        SELECT p.id, planta_aloag, 5000, 0, 'barra'::unidad_medida, NOW()
        FROM productos p WHERE p.codigo_producto IN ('BAR-8MM-6M', 'BAR-10MM-6M', 'BAR-12MM-12M', 'BAR-16MM-12M')
        UNION ALL
        SELECT p.id, planta_milagro, 3000, 0, 'barra'::unidad_medida, NOW()
        FROM productos p WHERE p.codigo_producto IN ('BAR-8MM-6M', 'BAR-10MM-6M', 'BAR-12MM-12M', 'BAR-16MM-12M');
    END IF;
    
    IF cat_barras_lisas IS NOT NULL THEN
        INSERT INTO productos (categoria_id, codigo_producto, nombre, descripcion, descripcion_tecnica, peso_unitario_kg, unidad_medida, precio_base, activo)
        VALUES
        (cat_barras_lisas, 'BAR-LIS-8MM', 'Barra Lisa 8mm x 6m', 'Barra de acero liso de 8mm de diámetro y 6 metros de longitud', 'Acero A36 según norma ASTM', 2.96, 'barra'::unidad_medida, 4.20, true),
        (cat_barras_lisas, 'BAR-LIS-10MM', 'Barra Lisa 10mm x 6m', 'Barra de acero liso de 10mm de diámetro y 6 metros de longitud', 'Acero A36 según norma ASTM', 4.63, 'barra'::unidad_medida, 6.50, true);
        
        -- Insertar inventario
        INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, cantidad_reservada, unidad, fecha_actualizacion)
        SELECT p.id, planta_aloag, 2000, 0, 'barra'::unidad_medida, NOW()
        FROM productos p WHERE p.codigo_producto IN ('BAR-LIS-8MM', 'BAR-LIS-10MM')
        UNION ALL
        SELECT p.id, planta_milagro, 1500, 0, 'barra'::unidad_medida, NOW()
        FROM productos p WHERE p.codigo_producto IN ('BAR-LIS-8MM', 'BAR-LIS-10MM');
    END IF;
END $$;

-- ============================================================================
-- MENSAJE DE CONFIRMACIÓN
-- ============================================================================

DO $$
BEGIN
    RAISE NOTICE '============================================';
    RAISE NOTICE 'Datos iniciales cargados exitosamente';
    RAISE NOTICE '============================================';
    RAISE NOTICE 'Plantas de producción: 2';
    RAISE NOTICE 'Oficinas comerciales: 6';
    RAISE NOTICE 'Centros de acopio: 4';
    RAISE NOTICE 'Categorías principales: 6';
    RAISE NOTICE 'Subcategorías: 8';
    RAISE NOTICE 'Productos de ejemplo: 6';
    RAISE NOTICE 'Zonas de envío: 7';
    RAISE NOTICE '============================================';
END $$;





