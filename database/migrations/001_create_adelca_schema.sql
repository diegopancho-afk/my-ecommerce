-- ============================================================================
-- MIGRACIÓN: Esquema completo de base de datos para E-commerce de ADELCA
-- Descripción: Crea todas las tablas, tipos y relaciones para el sistema
-- Autor: Sistema
-- Fecha: 2024
-- ============================================================================

-- ============================================================================
-- PASO 1: CREAR TIPOS ENUM
-- ============================================================================

-- Tipo de cliente
CREATE TYPE tipo_cliente AS ENUM (
  'empresa', 
  'constructor', 
  'particular', 
  'distribuidor'
);

-- Tipo de dirección
CREATE TYPE tipo_direccion AS ENUM (
  'facturacion', 
  'entrega'
);

-- Estado de pedido
CREATE TYPE estado_pedido AS ENUM (
  'cotizacion',
  'confirmado',
  'en_produccion',
  'listo_despacho',
  'en_transito',
  'entregado',
  'cancelado'
);

-- Método de pago
CREATE TYPE metodo_pago AS ENUM (
  'transferencia',
  'credito',
  'efectivo',
  'cheque',
  'tarjeta'
);

-- Tipo de entrega
CREATE TYPE tipo_entrega AS ENUM (
  'retiro_planta',
  'envio_direccion'
);

-- Unidad de medida
CREATE TYPE unidad_medida AS ENUM (
  'kg',
  'ton',
  'barra',
  'rollo',
  'mt',
  'm2',
  'unidad'
);

-- Estado de pago
CREATE TYPE estado_pago AS ENUM (
  'pendiente',
  'verificando',
  'aprobado',
  'rechazado'
);

-- Estado de envío
CREATE TYPE estado_envio AS ENUM (
  'preparando',
  'despachado',
  'en_ruta',
  'entregado',
  'devuelto'
);

-- Tipo de documento
CREATE TYPE tipo_documento AS ENUM (
  'ficha_tecnica',
  'certificado',
  'hoja_seguridad',
  'catalogo'
);

-- Tipo de promoción
CREATE TYPE tipo_promocion AS ENUM (
  'descuento_porcentaje',
  'descuento_fijo',
  'envio_gratis',
  'precio_especial'
);

-- Estado de ticket
CREATE TYPE estado_ticket AS ENUM (
  'abierto',
  'en_proceso',
  'resuelto',
  'cerrado'
);

-- Prioridad de ticket
CREATE TYPE prioridad_ticket AS ENUM (
  'baja',
  'media',
  'alta',
  'urgente'
);

-- ============================================================================
-- PASO 2: TABLAS DE USUARIOS Y AUTENTICACIÓN
-- ============================================================================

-- Perfiles de usuario (extiende auth.users de Supabase)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo_cliente tipo_cliente NOT NULL DEFAULT 'particular',
  razon_social TEXT,
  ruc TEXT,
  telefono TEXT NOT NULL,
  cargo_contacto TEXT,
  credito_aprobado BOOLEAN NOT NULL DEFAULT false,
  limite_credito DECIMAL(12, 2),
  credito_disponible DECIMAL(12, 2),
  email_facturacion TEXT,
  observaciones TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Direcciones de usuario
CREATE TABLE direcciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo tipo_direccion NOT NULL,
  nombre_contacto TEXT NOT NULL,
  telefono_contacto TEXT NOT NULL,
  provincia TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  direccion_completa TEXT NOT NULL,
  referencia TEXT,
  codigo_postal TEXT,
  latitud DECIMAL(10, 8),
  longitud DECIMAL(11, 8),
  is_default BOOLEAN NOT NULL DEFAULT false,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 3: TABLAS DE PRODUCTOS
-- ============================================================================

-- Categorías de productos (jerárquica)
CREATE TABLE categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  descripcion TEXT,
  parent_id UUID REFERENCES categorias(id) ON DELETE CASCADE,
  imagen_url TEXT,
  orden INTEGER NOT NULL DEFAULT 0,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Productos de acero
CREATE TABLE productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria_id UUID NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
  codigo_producto TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  descripcion_tecnica TEXT,
  es_bajo_pedido BOOLEAN NOT NULL DEFAULT false,
  peso_unitario_kg DECIMAL(10, 3),
  unidad_medida unidad_medida NOT NULL DEFAULT 'unidad',
  precio_base DECIMAL(12, 2) NOT NULL,
  moneda TEXT NOT NULL DEFAULT 'USD',
  margen_negociacion DECIMAL(5, 2),
  activo BOOLEAN NOT NULL DEFAULT true,
  destacado BOOLEAN NOT NULL DEFAULT false,
  nuevo BOOLEAN NOT NULL DEFAULT false,
  stock_minimo INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Especificaciones técnicas de productos
CREATE TABLE especificaciones_tecnicas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  norma_tecnica TEXT,
  grado_acero TEXT,
  diametro TEXT,
  longitud TEXT,
  espesor TEXT,
  ancho TEXT,
  resistencia TEXT,
  acabado TEXT,
  composicion_quimica TEXT,
  propiedades_mecanicas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Imágenes de productos
CREATE TABLE imagenes_productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT,
  orden INTEGER NOT NULL DEFAULT 0,
  es_principal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Documentos de productos (fichas técnicas, etc.)
CREATE TABLE documentos_productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  nombre_archivo TEXT NOT NULL,
  url_documento TEXT NOT NULL,
  tipo tipo_documento NOT NULL,
  tamanio_bytes BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Certificaciones de productos
CREATE TABLE certificaciones_productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  tipo_certificacion TEXT NOT NULL,
  organismo_certificador TEXT NOT NULL,
  numero_certificado TEXT NOT NULL,
  fecha_emision DATE NOT NULL,
  fecha_vencimiento DATE,
  documento_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 4: TABLAS DE INVENTARIO Y LOGÍSTICA
-- ============================================================================

-- Plantas de producción de Adelca
CREATE TABLE plantas_produccion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  codigo TEXT NOT NULL UNIQUE,
  provincia TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  direccion TEXT NOT NULL,
  telefono TEXT,
  email TEXT,
  capacidad_produccion_ton DECIMAL(10, 2),
  atiende_retiros BOOLEAN NOT NULL DEFAULT true,
  horario_atencion TEXT,
  latitud DECIMAL(10, 8),
  longitud DECIMAL(11, 8),
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Inventario por producto y planta
CREATE TABLE inventarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  planta_id UUID NOT NULL REFERENCES plantas_produccion(id) ON DELETE CASCADE,
  cantidad_disponible DECIMAL(12, 3) NOT NULL DEFAULT 0,
  cantidad_reservada DECIMAL(12, 3) NOT NULL DEFAULT 0,
  unidad unidad_medida NOT NULL,
  lote TEXT,
  fecha_produccion DATE,
  fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ubicacion_almacen TEXT,
  observaciones TEXT,
  UNIQUE(producto_id, planta_id, lote)
);

-- Oficinas comerciales
CREATE TABLE oficinas_comerciales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  codigo TEXT NOT NULL UNIQUE,
  provincia TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  direccion TEXT NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT NOT NULL,
  atiende_retiros BOOLEAN NOT NULL DEFAULT false,
  horario_atencion TEXT NOT NULL,
  latitud DECIMAL(10, 8),
  longitud DECIMAL(11, 8),
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Centros de acopio de chatarra
CREATE TABLE centros_acopio (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  codigo TEXT NOT NULL UNIQUE,
  provincia TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  direccion TEXT NOT NULL,
  telefono TEXT,
  tipo_material_aceptado TEXT[] NOT NULL DEFAULT '{}',
  horario TEXT NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 5: TABLAS DE VENTAS
-- ============================================================================

-- Carritos de compra
CREATE TABLE carritos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Items del carrito
CREATE TABLE items_carrito (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  carrito_id UUID NOT NULL REFERENCES carritos(id) ON DELETE CASCADE,
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  cantidad DECIMAL(12, 3) NOT NULL,
  unidad unidad_medida NOT NULL,
  precio_unitario DECIMAL(12, 2) NOT NULL,
  planta_origen_id UUID REFERENCES plantas_produccion(id),
  notas_especiales TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Pedidos
CREATE TABLE pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_pedido TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  estado estado_pedido NOT NULL DEFAULT 'cotizacion',
  subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0,
  impuestos DECIMAL(12, 2) NOT NULL DEFAULT 0,
  descuento DECIMAL(12, 2) NOT NULL DEFAULT 0,
  costo_transporte DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total DECIMAL(12, 2) NOT NULL DEFAULT 0,
  metodo_pago metodo_pago NOT NULL,
  tipo_entrega tipo_entrega NOT NULL,
  direccion_entrega_id UUID REFERENCES direcciones(id),
  planta_retiro_id UUID REFERENCES plantas_produccion(id),
  fecha_entrega_estimada DATE,
  fecha_entrega_real DATE,
  notas_cliente TEXT,
  notas_internas TEXT,
  vendedor_id UUID REFERENCES auth.users(id),
  aprobado_por UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Items del pedido
CREATE TABLE items_pedido (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
  cantidad DECIMAL(12, 3) NOT NULL,
  unidad unidad_medida NOT NULL,
  precio_unitario DECIMAL(12, 2) NOT NULL,
  descuento DECIMAL(12, 2) NOT NULL DEFAULT 0,
  subtotal DECIMAL(12, 2) NOT NULL,
  planta_origen_id UUID NOT NULL REFERENCES plantas_produccion(id),
  lote TEXT,
  peso_total_kg DECIMAL(12, 3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Cotizaciones
CREATE TABLE cotizaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  codigo_cotizacion TEXT NOT NULL UNIQUE,
  vigencia_hasta DATE NOT NULL,
  observaciones_vendedor TEXT,
  condiciones_comerciales TEXT,
  tiempo_entrega_estimado TEXT,
  aprobada BOOLEAN NOT NULL DEFAULT false,
  fecha_aprobacion TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 6: TABLAS DE PAGOS Y FACTURACIÓN
-- ============================================================================

-- Pagos
CREATE TABLE pagos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  monto DECIMAL(12, 2) NOT NULL,
  metodo_pago metodo_pago NOT NULL,
  estado estado_pago NOT NULL DEFAULT 'pendiente',
  fecha_pago TIMESTAMPTZ,
  referencia_bancaria TEXT,
  banco_origen TEXT,
  comprobante_url TEXT,
  verificado_por UUID REFERENCES auth.users(id),
  observaciones TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Facturas
CREATE TABLE facturas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  numero_factura TEXT NOT NULL UNIQUE,
  fecha_emision DATE NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  descuento DECIMAL(12, 2) NOT NULL DEFAULT 0,
  subtotal_12 DECIMAL(12, 2) NOT NULL DEFAULT 0,
  subtotal_0 DECIMAL(12, 2) NOT NULL DEFAULT 0,
  iva DECIMAL(12, 2) NOT NULL,
  total DECIMAL(12, 2) NOT NULL,
  archivo_pdf_url TEXT,
  archivo_xml_url TEXT,
  sri_autorizacion TEXT,
  sri_clave_acceso TEXT,
  sri_fecha_autorizacion TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 7: TABLAS DE LOGÍSTICA Y TRANSPORTE
-- ============================================================================

-- Transportistas
CREATE TABLE transportistas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  ruc TEXT NOT NULL UNIQUE,
  telefono TEXT NOT NULL,
  email TEXT,
  tipo_vehiculo TEXT NOT NULL,
  capacidad_carga_kg DECIMAL(12, 2) NOT NULL,
  placa_vehiculo TEXT,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Envíos
CREATE TABLE envios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  transportista_id UUID REFERENCES transportistas(id),
  placa_vehiculo TEXT NOT NULL,
  conductor_nombre TEXT NOT NULL,
  conductor_cedula TEXT NOT NULL,
  conductor_telefono TEXT,
  fecha_despacho TIMESTAMPTZ NOT NULL,
  fecha_entrega_estimada DATE NOT NULL,
  fecha_entrega_real TIMESTAMPTZ,
  estado estado_envio NOT NULL DEFAULT 'preparando',
  guia_remision TEXT NOT NULL UNIQUE,
  peso_total_kg DECIMAL(12, 3) NOT NULL,
  firma_recepcion_url TEXT,
  observaciones TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tracking de envío
CREATE TABLE tracking_envios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  envio_id UUID NOT NULL REFERENCES envios(id) ON DELETE CASCADE,
  estado estado_envio NOT NULL,
  ubicacion TEXT,
  descripcion TEXT NOT NULL,
  latitud DECIMAL(10, 8),
  longitud DECIMAL(11, 8),
  fecha_hora TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 8: TABLAS DE PRECIOS Y PROMOCIONES
-- ============================================================================

-- Historial de precios
CREATE TABLE historial_precios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  precio_anterior DECIMAL(12, 2) NOT NULL,
  precio_nuevo DECIMAL(12, 2) NOT NULL,
  motivo TEXT,
  usuario_id UUID REFERENCES auth.users(id),
  fecha_cambio TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Precios por volumen
CREATE TABLE precios_volumen (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  cantidad_minima DECIMAL(12, 3) NOT NULL,
  cantidad_maxima DECIMAL(12, 3),
  precio_unitario DECIMAL(12, 2) NOT NULL,
  porcentaje_descuento DECIMAL(5, 2),
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Promociones
CREATE TABLE promociones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  tipo tipo_promocion NOT NULL,
  valor DECIMAL(12, 2) NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  cantidad_minima DECIMAL(12, 3),
  monto_minimo DECIMAL(12, 2),
  codigo_promocional TEXT UNIQUE,
  usos_maximos INTEGER,
  usos_por_cliente INTEGER,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Productos aplicables a promociones
CREATE TABLE promociones_productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  promocion_id UUID NOT NULL REFERENCES promociones(id) ON DELETE CASCADE,
  producto_id UUID REFERENCES productos(id) ON DELETE CASCADE,
  categoria_id UUID REFERENCES categorias(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Banners promocionales
CREATE TABLE banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  descripcion TEXT,
  imagen_url TEXT NOT NULL,
  imagen_mobile_url TEXT,
  enlace TEXT,
  tipo TEXT NOT NULL,
  orden INTEGER NOT NULL DEFAULT 0,
  fecha_inicio DATE,
  fecha_fin DATE,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 9: TABLAS DE SERVICIO AL CLIENTE
-- ============================================================================

-- Reseñas de productos
CREATE TABLE resenas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pedido_id UUID REFERENCES pedidos(id) ON DELETE SET NULL,
  calificacion INTEGER NOT NULL CHECK (calificacion >= 1 AND calificacion <= 5),
  titulo TEXT,
  comentario TEXT,
  ventajas TEXT,
  desventajas TEXT,
  recomendado BOOLEAN NOT NULL DEFAULT true,
  aprobado BOOLEAN NOT NULL DEFAULT false,
  moderado_por UUID REFERENCES auth.users(id),
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Respuestas a reseñas
CREATE TABLE respuestas_resenas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resena_id UUID NOT NULL REFERENCES resenas(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  respuesta TEXT NOT NULL,
  es_oficial BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tickets de soporte
CREATE TABLE tickets_soporte (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_ticket TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pedido_id UUID REFERENCES pedidos(id) ON DELETE SET NULL,
  producto_id UUID REFERENCES productos(id) ON DELETE SET NULL,
  asunto TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  estado estado_ticket NOT NULL DEFAULT 'abierto',
  prioridad prioridad_ticket NOT NULL DEFAULT 'media',
  categoria TEXT,
  asignado_a UUID REFERENCES auth.users(id),
  fecha_resolucion TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Mensajes de ticket
CREATE TABLE mensajes_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES tickets_soporte(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mensaje TEXT NOT NULL,
  adjuntos_url TEXT[],
  es_interno BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Preguntas sobre productos
CREATE TABLE preguntas_productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pregunta TEXT NOT NULL,
  respuesta TEXT,
  respondido_por UUID REFERENCES auth.users(id),
  aprobado BOOLEAN NOT NULL DEFAULT false,
  fecha_pregunta DATE NOT NULL DEFAULT CURRENT_DATE,
  fecha_respuesta DATE
);

-- ============================================================================
-- PASO 10: TABLAS DE ANÁLISIS Y REPORTES
-- ============================================================================

-- Historial de navegación
CREATE TABLE historial_navegacion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  pagina TEXT NOT NULL,
  producto_id UUID REFERENCES productos(id) ON DELETE SET NULL,
  categoria_id UUID REFERENCES categorias(id) ON DELETE SET NULL,
  referrer TEXT,
  fecha_hora TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Productos vistos recientemente
CREATE TABLE productos_vistos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  fecha_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, producto_id)
);

-- Lista de deseos
CREATE TABLE lista_deseos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  notas TEXT,
  notificar_disponibilidad BOOLEAN NOT NULL DEFAULT false,
  notificar_descuento BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, producto_id)
);

-- ============================================================================
-- PASO 11: TABLAS DE RECICLAJE Y SOSTENIBILIDAD
-- ============================================================================

-- Registro de reciclaje
CREATE TABLE reciclaje_registros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha DATE NOT NULL,
  centro_acopio_id UUID NOT NULL REFERENCES centros_acopio(id) ON DELETE CASCADE,
  tipo_material TEXT NOT NULL,
  peso_kg DECIMAL(12, 3) NOT NULL,
  origen TEXT,
  proveedor TEXT,
  observaciones TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Métricas de sostenibilidad
CREATE TABLE metricas_sostenibilidad (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  periodo TEXT NOT NULL UNIQUE,
  toneladas_recicladas DECIMAL(12, 3) NOT NULL DEFAULT 0,
  co2_evitado_kg DECIMAL(12, 3) NOT NULL DEFAULT 0,
  energia_ahorrada_kwh DECIMAL(12, 3) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 12: TABLAS DE CONFIGURACIÓN
-- ============================================================================

-- Configuración del sistema
CREATE TABLE configuracion_sistema (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clave TEXT NOT NULL UNIQUE,
  valor TEXT NOT NULL,
  tipo TEXT NOT NULL,
  descripcion TEXT,
  actualizado_por UUID REFERENCES auth.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Configuración de impuestos
CREATE TABLE configuracion_impuestos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  porcentaje DECIMAL(5, 2) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT true,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Zonas de envío
CREATE TABLE zonas_envio (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  provincias TEXT[] NOT NULL,
  ciudades TEXT[],
  tarifa_base DECIMAL(12, 2) NOT NULL,
  tarifa_por_kg DECIMAL(12, 2),
  tiempo_entrega_dias INTEGER NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PASO 13: CREAR ÍNDICES PARA OPTIMIZACIÓN
-- ============================================================================

-- Índices para profiles
CREATE INDEX idx_profiles_tipo_cliente ON profiles(tipo_cliente);
CREATE INDEX idx_profiles_ruc ON profiles(ruc) WHERE ruc IS NOT NULL;

-- Índices para direcciones
CREATE INDEX idx_direcciones_user_id ON direcciones(user_id);
CREATE INDEX idx_direcciones_default ON direcciones(user_id, is_default) WHERE is_default = true;

-- Índices para categorías
CREATE INDEX idx_categorias_parent ON categorias(parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX idx_categorias_slug ON categorias(slug);

-- Índices para productos
CREATE INDEX idx_productos_categoria ON productos(categoria_id);
CREATE INDEX idx_productos_codigo ON productos(codigo_producto);
CREATE INDEX idx_productos_activo ON productos(activo) WHERE activo = true;
CREATE INDEX idx_productos_destacado ON productos(destacado) WHERE destacado = true;

-- Índices para inventarios
CREATE INDEX idx_inventarios_producto ON inventarios(producto_id);
CREATE INDEX idx_inventarios_planta ON inventarios(planta_id);
CREATE INDEX idx_inventarios_disponibilidad ON inventarios(producto_id, planta_id, cantidad_disponible);

-- Índices para carritos
CREATE INDEX idx_items_carrito_carrito ON items_carrito(carrito_id);
CREATE INDEX idx_items_carrito_producto ON items_carrito(producto_id);

-- Índices para pedidos
CREATE INDEX idx_pedidos_user ON pedidos(user_id);
CREATE INDEX idx_pedidos_estado ON pedidos(estado);
CREATE INDEX idx_pedidos_numero ON pedidos(numero_pedido);
CREATE INDEX idx_pedidos_fecha ON pedidos(created_at);

-- Índices para items de pedido
CREATE INDEX idx_items_pedido_pedido ON items_pedido(pedido_id);
CREATE INDEX idx_items_pedido_producto ON items_pedido(producto_id);

-- Índices para pagos
CREATE INDEX idx_pagos_pedido ON pagos(pedido_id);
CREATE INDEX idx_pagos_estado ON pagos(estado);

-- Índices para envíos
CREATE INDEX idx_envios_pedido ON envios(pedido_id);
CREATE INDEX idx_envios_estado ON envios(estado);
CREATE INDEX idx_envios_guia ON envios(guia_remision);

-- Índices para promociones
CREATE INDEX idx_promociones_fechas ON promociones(fecha_inicio, fecha_fin) WHERE activo = true;
CREATE INDEX idx_promociones_codigo ON promociones(codigo_promocional) WHERE codigo_promocional IS NOT NULL;

-- Índices para reseñas
CREATE INDEX idx_resenas_producto ON resenas(producto_id);
CREATE INDEX idx_resenas_user ON resenas(user_id);
CREATE INDEX idx_resenas_aprobado ON resenas(aprobado) WHERE aprobado = true;

-- Índices para tickets
CREATE INDEX idx_tickets_user ON tickets_soporte(user_id);
CREATE INDEX idx_tickets_estado ON tickets_soporte(estado);
CREATE INDEX idx_tickets_asignado ON tickets_soporte(asignado_a) WHERE asignado_a IS NOT NULL;

-- ============================================================================
-- PASO 14: CREAR FUNCIONES Y TRIGGERS
-- ============================================================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a todas las tablas con updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_direcciones_updated_at BEFORE UPDATE ON direcciones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categorias_updated_at BEFORE UPDATE ON categorias
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_productos_updated_at BEFORE UPDATE ON productos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_especificaciones_tecnicas_updated_at BEFORE UPDATE ON especificaciones_tecnicas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_plantas_produccion_updated_at BEFORE UPDATE ON plantas_produccion
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_oficinas_comerciales_updated_at BEFORE UPDATE ON oficinas_comerciales
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_centros_acopio_updated_at BEFORE UPDATE ON centros_acopio
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_carritos_updated_at BEFORE UPDATE ON carritos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_items_carrito_updated_at BEFORE UPDATE ON items_carrito
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pedidos_updated_at BEFORE UPDATE ON pedidos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cotizaciones_updated_at BEFORE UPDATE ON cotizaciones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pagos_updated_at BEFORE UPDATE ON pagos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transportistas_updated_at BEFORE UPDATE ON transportistas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_envios_updated_at BEFORE UPDATE ON envios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_promociones_updated_at BEFORE UPDATE ON promociones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_banners_updated_at BEFORE UPDATE ON banners
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_resenas_updated_at BEFORE UPDATE ON resenas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tickets_soporte_updated_at BEFORE UPDATE ON tickets_soporte
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_zonas_envio_updated_at BEFORE UPDATE ON zonas_envio
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para registrar cambios de precio
CREATE OR REPLACE FUNCTION registrar_cambio_precio()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.precio_base != NEW.precio_base THEN
    INSERT INTO historial_precios (producto_id, precio_anterior, precio_nuevo)
    VALUES (NEW.id, OLD.precio_base, NEW.precio_base);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_registrar_cambio_precio
  AFTER UPDATE ON productos
  FOR EACH ROW
  WHEN (OLD.precio_base IS DISTINCT FROM NEW.precio_base)
  EXECUTE FUNCTION registrar_cambio_precio();

-- Función para actualizar inventario al crear pedido
CREATE OR REPLACE FUNCTION actualizar_inventario_pedido()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE inventarios
  SET cantidad_reservada = cantidad_reservada + NEW.cantidad
  WHERE producto_id = NEW.producto_id 
    AND planta_id = NEW.planta_origen_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_reservar_inventario
  AFTER INSERT ON items_pedido
  FOR EACH ROW
  EXECUTE FUNCTION actualizar_inventario_pedido();

-- Función para generar número de pedido
CREATE OR REPLACE FUNCTION generar_numero_pedido()
RETURNS TRIGGER AS $$
DECLARE
  anio TEXT;
  contador INTEGER;
  nuevo_numero TEXT;
BEGIN
  IF NEW.numero_pedido IS NULL OR NEW.numero_pedido = '' THEN
    anio := EXTRACT(YEAR FROM NOW())::TEXT;
    
    SELECT COUNT(*) + 1 INTO contador
    FROM pedidos
    WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM NOW());
    
    nuevo_numero := 'PED-' || anio || '-' || LPAD(contador::TEXT, 5, '0');
    NEW.numero_pedido := nuevo_numero;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_generar_numero_pedido
  BEFORE INSERT ON pedidos
  FOR EACH ROW
  EXECUTE FUNCTION generar_numero_pedido();

-- ============================================================================
-- PASO 15: HABILITAR ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Habilitar RLS en todas las tablas principales
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE direcciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE carritos ENABLE ROW LEVEL SECURITY;
ALTER TABLE items_carrito ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE items_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos ENABLE ROW LEVEL SECURITY;
ALTER TABLE facturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE resenas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets_soporte ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensajes_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos_vistos ENABLE ROW LEVEL SECURITY;
ALTER TABLE lista_deseos ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Los usuarios pueden ver su propio perfil"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Los usuarios pueden actualizar su propio perfil"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Políticas para direcciones
CREATE POLICY "Los usuarios pueden ver sus propias direcciones"
  ON direcciones FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden insertar sus propias direcciones"
  ON direcciones FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden actualizar sus propias direcciones"
  ON direcciones FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden eliminar sus propias direcciones"
  ON direcciones FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para carritos
CREATE POLICY "Los usuarios pueden ver su propio carrito"
  ON carritos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden crear su propio carrito"
  ON carritos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Políticas para items_carrito
CREATE POLICY "Los usuarios pueden ver items de su carrito"
  ON items_carrito FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM carritos WHERE carritos.id = items_carrito.carrito_id AND carritos.user_id = auth.uid()
  ));

CREATE POLICY "Los usuarios pueden agregar items a su carrito"
  ON items_carrito FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM carritos WHERE carritos.id = items_carrito.carrito_id AND carritos.user_id = auth.uid()
  ));

CREATE POLICY "Los usuarios pueden actualizar items de su carrito"
  ON items_carrito FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM carritos WHERE carritos.id = items_carrito.carrito_id AND carritos.user_id = auth.uid()
  ));

CREATE POLICY "Los usuarios pueden eliminar items de su carrito"
  ON items_carrito FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM carritos WHERE carritos.id = items_carrito.carrito_id AND carritos.user_id = auth.uid()
  ));

-- Políticas para pedidos
CREATE POLICY "Los usuarios pueden ver sus propios pedidos"
  ON pedidos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden crear sus propios pedidos"
  ON pedidos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Políticas para items_pedido
CREATE POLICY "Los usuarios pueden ver items de sus pedidos"
  ON items_pedido FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM pedidos WHERE pedidos.id = items_pedido.pedido_id AND pedidos.user_id = auth.uid()
  ));

-- Políticas para productos (lectura pública)
CREATE POLICY "Cualquiera puede ver productos activos"
  ON productos FOR SELECT
  USING (activo = true);

-- Políticas para categorías (lectura pública)
CREATE POLICY "Cualquiera puede ver categorías activas"
  ON categorias FOR SELECT
  USING (activo = true);

-- Políticas para lista de deseos
CREATE POLICY "Los usuarios pueden ver su lista de deseos"
  ON lista_deseos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden agregar a su lista de deseos"
  ON lista_deseos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden eliminar de su lista de deseos"
  ON lista_deseos FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- FIN DE LA MIGRACIÓN
-- ============================================================================

-- Comentario final
COMMENT ON SCHEMA public IS 'Esquema completo para E-commerce de ADELCA - Empresa siderúrgica ecuatoriana';





