-- ============================================================================
-- SISTEMA DE AUDITORÍA Y MOVIMIENTOS - ADELCA E-COMMERCE
-- ============================================================================
-- Este script crea un sistema completo de auditoría para registrar todos los
-- movimientos y acciones de los usuarios en el sistema
-- ============================================================================

-- ============================================================================
-- ENUMS PARA AUDITORÍA
-- ============================================================================

-- Tipos de acciones que se pueden auditar
CREATE TYPE tipo_accion_audit AS ENUM (
  'crear',           -- CREATE
  'leer',            -- READ/SELECT
  'actualizar',      -- UPDATE
  'eliminar',        -- DELETE
  'login',           -- Inicio de sesión
  'logout',          -- Cierre de sesión
  'buscar',          -- Búsquedas
  'agregar_carrito', -- Agregar al carrito
  'remover_carrito', -- Remover del carrito
  'checkout',        -- Proceso de compra
  'pago',            -- Procesamiento de pago
  'envio',           -- Envío de productos
  'cancelar',        -- Cancelaciones
  'modificar_precio',-- Cambios de precio
  'descuento',       -- Aplicación de descuentos
  'error',           -- Errores del sistema
  'configuracion'    -- Cambios de configuración
);

-- Niveles de criticidad de las acciones
CREATE TYPE nivel_criticidad_audit AS ENUM (
  'bajo',      -- Acciones de bajo impacto
  'medio',     -- Acciones de impacto medio
  'alto',      -- Acciones de alto impacto
  'critico'    -- Acciones críticas del sistema
);

-- Resultado de la acción
CREATE TYPE resultado_accion_audit AS ENUM (
  'exitoso',
  'fallido',
  'parcial'
);

-- ============================================================================
-- TABLA PRINCIPAL DE AUDITORÍA
-- ============================================================================

CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT, -- Para tracking de sesiones anónimas
  ip_address INET,
  user_agent TEXT,
  
  -- Información de la acción
  accion tipo_accion_audit NOT NULL,
  tabla_afectada TEXT,
  registro_id UUID, -- ID del registro afectado
  nivel_criticidad nivel_criticidad_audit NOT NULL DEFAULT 'medio',
  resultado resultado_accion_audit NOT NULL DEFAULT 'exitoso',
  
  -- Datos de la acción
  datos_anteriores JSONB, -- Estado antes del cambio
  datos_nuevos JSONB,     -- Estado después del cambio
  campos_modificados TEXT[], -- Lista de campos que cambiaron
  descripcion TEXT,
  
  -- Metadatos
  duracion_ms INTEGER, -- Tiempo que tomó la acción en milisegundos
  error_message TEXT,  -- Mensaje de error si aplica
  metadata JSONB,      -- Datos adicionales (coordenadas, referrer, etc.)
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Índices implícitos por las foreign keys
  CONSTRAINT valid_usuario_or_session CHECK (
    usuario_id IS NOT NULL OR session_id IS NOT NULL
  )
);

-- ============================================================================
-- TABLA DE MOVIMIENTOS DE INVENTARIO
-- ============================================================================

CREATE TABLE movimientos_inventario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  planta_id UUID NOT NULL REFERENCES plantas_produccion(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Tipo de movimiento
  tipo_movimiento TEXT NOT NULL CHECK (tipo_movimiento IN (
    'entrada',           -- Entrada de stock
    'salida',            -- Salida de stock
    'ajuste',            -- Ajuste de inventario
    'reserva',           -- Reserva para pedido
    'liberacion',        -- Liberación de reserva
    'transferencia',     -- Transferencia entre plantas
    'perdida',           -- Pérdida de material
    'devolucion'         -- Devolución de producto
  )),
  
  -- Cantidades
  cantidad_anterior DECIMAL(12, 3) NOT NULL,
  cantidad_movimiento DECIMAL(12, 3) NOT NULL,
  cantidad_nueva DECIMAL(12, 3) NOT NULL,
  unidad unidad_medida NOT NULL,
  
  -- Referencias
  pedido_id UUID REFERENCES pedidos(id) ON DELETE SET NULL,
  lote TEXT,
  numero_documento TEXT, -- Número de guía, factura, etc.
  
  -- Información adicional
  motivo TEXT,
  observaciones TEXT,
  costo_unitario DECIMAL(12, 2),
  costo_total DECIMAL(12, 2),
  
  -- Auditoría
  audit_log_id UUID REFERENCES audit_log(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Validaciones
  CONSTRAINT valid_cantidad_movimiento CHECK (cantidad_movimiento != 0),
  CONSTRAINT valid_cantidad_calculo CHECK (
    cantidad_nueva = cantidad_anterior + 
    CASE 
      WHEN tipo_movimiento IN ('entrada', 'liberacion', 'devolucion') THEN cantidad_movimiento
      ELSE -cantidad_movimiento
    END
  )
);

-- ============================================================================
-- TABLA DE MOVIMIENTOS FINANCIEROS
-- ============================================================================

CREATE TABLE movimientos_financieros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  pedido_id UUID REFERENCES pedidos(id) ON DELETE SET NULL,
  
  -- Tipo de movimiento
  tipo_movimiento TEXT NOT NULL CHECK (tipo_movimiento IN (
    'venta',            -- Venta de productos
    'pago_recibido',    -- Pago recibido
    'reembolso',        -- Reembolso realizado
    'descuento',        -- Descuento aplicado
    'comision',         -- Comisión de vendedor
    'gasto_envio',      -- Gastos de envío
    'impuesto',         -- Impuestos
    'ajuste_precio',    -- Ajuste de precio
    'costo_produccion'  -- Costo de producción
  )),
  
  -- Información financiera
  monto DECIMAL(15, 2) NOT NULL,
  moneda TEXT NOT NULL DEFAULT 'USD',
  tipo_cambio DECIMAL(10, 4) DEFAULT 1.0,
  
  -- Referencias
  metodo_pago metodo_pago,
  numero_transaccion TEXT,
  banco TEXT,
  fecha_transaccion TIMESTAMPTZ,
  
  -- Estado
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN (
    'pendiente',
    'procesado',
    'rechazado',
    'cancelado'
  )),
  
  -- Información adicional
  descripcion TEXT,
  referencia_externa TEXT,
  
  -- Auditoría
  audit_log_id UUID REFERENCES audit_log(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- TABLA DE MOVIMIENTOS DE USUARIOS
-- ============================================================================

CREATE TABLE movimientos_usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Tipo de movimiento
  tipo_movimiento TEXT NOT NULL CHECK (tipo_movimiento IN (
    'registro',         -- Registro de usuario
    'login',            -- Inicio de sesión
    'logout',           -- Cierre de sesión
    'cambio_password',  -- Cambio de contraseña
    'actualizacion_perfil', -- Actualización de perfil
    'agregar_direccion',    -- Agregar dirección
    'eliminar_direccion',   -- Eliminar dirección
    'cambio_rol',          -- Cambio de rol de usuario
    'suspension',          -- Suspensión de cuenta
    'reactivacion',        -- Reactivación de cuenta
    'verificacion_email',  -- Verificación de email
    'recuperacion_password' -- Recuperación de contraseña
  )),
  
  -- Información del movimiento
  datos_anteriores JSONB,
  datos_nuevos JSONB,
  ip_address INET,
  user_agent TEXT,
  
  -- Referencias
  administrador_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  motivo TEXT,
  
  -- Auditoría
  audit_log_id UUID REFERENCES audit_log(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- TABLA DE ACTIVIDADES DE NAVEGACIÓN
-- ============================================================================

CREATE TABLE actividades_navegacion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  
  -- Información de la página
  pagina TEXT NOT NULL,
  ruta TEXT NOT NULL,
  metodo_http TEXT,
  
  -- Referencias
  producto_id UUID REFERENCES productos(id) ON DELETE SET NULL,
  categoria_id UUID REFERENCES categorias(id) ON DELETE SET NULL,
  pedido_id UUID REFERENCES pedidos(id) ON DELETE SET NULL,
  
  -- Información técnica
  ip_address INET,
  user_agent TEXT,
  referrer TEXT,
  tiempo_carga_ms INTEGER,
  
  -- Metadatos
  parametros_url JSONB,
  datos_formulario JSONB,
  errores TEXT[],
  
  -- Auditoría
  audit_log_id UUID REFERENCES audit_log(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Índices implícitos
  CONSTRAINT valid_usuario_or_session_nav CHECK (
    usuario_id IS NOT NULL OR session_id IS NOT NULL
  )
);

-- ============================================================================
-- TABLA DE MOVIMIENTOS DE PEDIDOS
-- ============================================================================

CREATE TABLE movimientos_pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Tipo de movimiento
  tipo_movimiento TEXT NOT NULL CHECK (tipo_movimiento IN (
    'creado',           -- Pedido creado
    'confirmado',       -- Pedido confirmado
    'en_produccion',    -- En producción
    'listo_despacho',   -- Listo para despacho
    'despachado',       -- Despachado
    'en_transito',      -- En tránsito
    'entregado',        -- Entregado
    'cancelado',        -- Cancelado
    'modificado',       -- Modificado
    'item_agregado',    -- Item agregado
    'item_removido',    -- Item removido
    'precio_modificado' -- Precio modificado
  )),
  
  -- Información del cambio
  estado_anterior estado_pedido,
  estado_nuevo estado_pedido,
  datos_anteriores JSONB,
  datos_nuevos JSONB,
  
  -- Referencias
  item_pedido_id UUID REFERENCES items_pedido(id) ON DELETE SET NULL,
  vendedor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Información adicional
  motivo TEXT,
  observaciones TEXT,
  fecha_estimada_anterior DATE,
  fecha_estimada_nueva DATE,
  
  -- Auditoría
  audit_log_id UUID REFERENCES audit_log(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================================================

-- Índices para audit_log
CREATE INDEX idx_audit_log_usuario_id ON audit_log(usuario_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);
CREATE INDEX idx_audit_log_accion ON audit_log(accion);
CREATE INDEX idx_audit_log_tabla_afectada ON audit_log(tabla_afectada);
CREATE INDEX idx_audit_log_nivel_criticidad ON audit_log(nivel_criticidad);
CREATE INDEX idx_audit_log_resultado ON audit_log(resultado);

-- Índices para movimientos_inventario
CREATE INDEX idx_mov_inventario_producto ON movimientos_inventario(producto_id);
CREATE INDEX idx_mov_inventario_planta ON movimientos_inventario(planta_id);
CREATE INDEX idx_mov_inventario_usuario ON movimientos_inventario(usuario_id);
CREATE INDEX idx_mov_inventario_pedido ON movimientos_inventario(pedido_id);
CREATE INDEX idx_mov_inventario_tipo ON movimientos_inventario(tipo_movimiento);
CREATE INDEX idx_mov_inventario_created_at ON movimientos_inventario(created_at);

-- Índices para movimientos_financieros
CREATE INDEX idx_mov_financieros_usuario ON movimientos_financieros(usuario_id);
CREATE INDEX idx_mov_financieros_pedido ON movimientos_financieros(pedido_id);
CREATE INDEX idx_mov_financieros_tipo ON movimientos_financieros(tipo_movimiento);
CREATE INDEX idx_mov_financieros_estado ON movimientos_financieros(estado);
CREATE INDEX idx_mov_financieros_fecha ON movimientos_financieros(fecha_transaccion);
CREATE INDEX idx_mov_financieros_created_at ON movimientos_financieros(created_at);

-- Índices para movimientos_usuarios
CREATE INDEX idx_mov_usuarios_usuario_id ON movimientos_usuarios(usuario_id);
CREATE INDEX idx_mov_usuarios_tipo ON movimientos_usuarios(tipo_movimiento);
CREATE INDEX idx_mov_usuarios_admin ON movimientos_usuarios(administrador_id);
CREATE INDEX idx_mov_usuarios_created_at ON movimientos_usuarios(created_at);

-- Índices para actividades_navegacion
CREATE INDEX idx_act_navegacion_usuario ON actividades_navegacion(usuario_id);
CREATE INDEX idx_act_navegacion_session ON actividades_navegacion(session_id);
CREATE INDEX idx_act_navegacion_pagina ON actividades_navegacion(pagina);
CREATE INDEX idx_act_navegacion_producto ON actividades_navegacion(producto_id);
CREATE INDEX idx_act_navegacion_categoria ON actividades_navegacion(categoria_id);
CREATE INDEX idx_act_navegacion_created_at ON actividades_navegacion(created_at);

-- Índices para movimientos_pedidos
CREATE INDEX idx_mov_pedidos_pedido_id ON movimientos_pedidos(pedido_id);
CREATE INDEX idx_mov_pedidos_usuario ON movimientos_pedidos(usuario_id);
CREATE INDEX idx_mov_pedidos_tipo ON movimientos_pedidos(tipo_movimiento);
CREATE INDEX idx_mov_pedidos_vendedor ON movimientos_pedidos(vendedor_id);
CREATE INDEX idx_mov_pedidos_created_at ON movimientos_pedidos(created_at);

-- ============================================================================
-- TRIGGERS PARA AUDITORÍA AUTOMÁTICA
-- ============================================================================

-- Función para crear log de auditoría
CREATE OR REPLACE FUNCTION crear_audit_log(
  p_accion tipo_accion_audit,
  p_tabla_afectada TEXT,
  p_registro_id UUID DEFAULT NULL,
  p_nivel_criticidad nivel_criticidad_audit DEFAULT 'medio',
  p_resultado resultado_accion_audit DEFAULT 'exitoso',
  p_datos_anteriores JSONB DEFAULT NULL,
  p_datos_nuevos JSONB DEFAULT NULL,
  p_campos_modificados TEXT[] DEFAULT NULL,
  p_descripcion TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_audit_id UUID;
BEGIN
  INSERT INTO audit_log (
    usuario_id,
    accion,
    tabla_afectada,
    registro_id,
    nivel_criticidad,
    resultado,
    datos_anteriores,
    datos_nuevos,
    campos_modificados,
    descripcion,
    metadata
  ) VALUES (
    auth.uid(),
    p_accion,
    p_tabla_afectada,
    p_registro_id,
    p_nivel_criticidad,
    p_resultado,
    p_datos_anteriores,
    p_datos_nuevos,
    p_campos_modificados,
    p_descripcion,
    p_metadata
  ) RETURNING id INTO v_audit_id;
  
  RETURN v_audit_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para movimientos_financieros
CREATE TRIGGER update_movimientos_financieros_updated_at 
  BEFORE UPDATE ON movimientos_financieros
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCIONES HELPER PARA MOVIMIENTOS
-- ============================================================================

-- Función para registrar movimiento de inventario
CREATE OR REPLACE FUNCTION registrar_movimiento_inventario(
  p_producto_id UUID,
  p_planta_id UUID,
  p_tipo_movimiento TEXT,
  p_cantidad DECIMAL(12, 3),
  p_unidad unidad_medida,
  p_motivo TEXT DEFAULT NULL,
  p_pedido_id UUID DEFAULT NULL,
  p_lote TEXT DEFAULT NULL,
  p_numero_documento TEXT DEFAULT NULL,
  p_observaciones TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_inventario_id UUID;
  v_cantidad_anterior DECIMAL(12, 3);
  v_cantidad_nueva DECIMAL(12, 3);
  v_movimiento_id UUID;
  v_audit_id UUID;
BEGIN
  -- Obtener inventario actual
  SELECT id, cantidad_disponible INTO v_inventario_id, v_cantidad_anterior
  FROM inventarios 
  WHERE producto_id = p_producto_id AND planta_id = p_planta_id;
  
  -- Si no existe inventario, crearlo con cantidad 0
  IF v_inventario_id IS NULL THEN
    INSERT INTO inventarios (producto_id, planta_id, cantidad_disponible, unidad)
    VALUES (p_producto_id, p_planta_id, 0, p_unidad)
    RETURNING id, cantidad_disponible INTO v_inventario_id, v_cantidad_anterior;
  END IF;
  
  -- Calcular nueva cantidad
  IF p_tipo_movimiento IN ('entrada', 'liberacion', 'devolucion') THEN
    v_cantidad_nueva := v_cantidad_anterior + p_cantidad;
  ELSE
    v_cantidad_nueva := v_cantidad_anterior - p_cantidad;
  END IF;
  
  -- Validar que no sea negativa
  IF v_cantidad_nueva < 0 THEN
    RAISE EXCEPTION 'Cantidad resultante no puede ser negativa';
  END IF;
  
  -- Actualizar inventario
  UPDATE inventarios 
  SET 
    cantidad_disponible = v_cantidad_nueva,
    fecha_actualizacion = NOW()
  WHERE id = v_inventario_id;
  
  -- Crear log de auditoría
  v_audit_id := crear_audit_log(
    'actualizar',
    'inventarios',
    v_inventario_id,
    'alto',
    'exitoso',
    jsonb_build_object('cantidad_disponible', v_cantidad_anterior),
    jsonb_build_object('cantidad_disponible', v_cantidad_nueva),
    ARRAY['cantidad_disponible'],
    'Movimiento de inventario: ' || p_tipo_movimiento
  );
  
  -- Registrar movimiento
  INSERT INTO movimientos_inventario (
    producto_id, planta_id, usuario_id, tipo_movimiento,
    cantidad_anterior, cantidad_movimiento, cantidad_nueva, unidad,
    pedido_id, lote, numero_documento, motivo, observaciones,
    audit_log_id
  ) VALUES (
    p_producto_id, p_planta_id, auth.uid(), p_tipo_movimiento,
    v_cantidad_anterior, p_cantidad, v_cantidad_nueva, p_unidad,
    p_pedido_id, p_lote, p_numero_documento, p_motivo, p_observaciones,
    v_audit_id
  ) RETURNING id INTO v_movimiento_id;
  
  RETURN v_movimiento_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- COMENTARIOS EN TABLAS
-- ============================================================================

COMMENT ON TABLE audit_log IS 'Registro principal de todas las acciones del sistema';
COMMENT ON TABLE movimientos_inventario IS 'Registro de todos los movimientos de inventario';
COMMENT ON TABLE movimientos_financieros IS 'Registro de movimientos financieros';
COMMENT ON TABLE movimientos_usuarios IS 'Registro de cambios en usuarios';
COMMENT ON TABLE actividades_navegacion IS 'Registro de actividades de navegación';
COMMENT ON TABLE movimientos_pedidos IS 'Registro de cambios en pedidos';

-- ============================================================================
-- FINALIZACIÓN
-- ============================================================================

-- Mensaje de confirmación
DO $$
BEGIN
  RAISE NOTICE 'Sistema de auditoría y movimientos creado exitosamente';
  RAISE NOTICE 'Tablas creadas: audit_log, movimientos_inventario, movimientos_financieros, movimientos_usuarios, actividades_navegacion, movimientos_pedidos';
  RAISE NOTICE 'Funciones creadas: crear_audit_log, registrar_movimiento_inventario';
END $$;
