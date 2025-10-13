-- ============================================================================
-- ROW LEVEL SECURITY (RLS) PARA SISTEMA DE AUDITORÍA - ADELCA E-COMMERCE
-- ============================================================================
-- Este script habilita RLS y define políticas de seguridad para las tablas
-- de auditoría y movimientos, asegurando acceso controlado a la información
-- ============================================================================

-- ============================================================================
-- HABILITAR ROW LEVEL SECURITY
-- ============================================================================

-- Habilitar RLS en todas las tablas de auditoría
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_inventario ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_financieros ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE actividades_navegacion ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_pedidos ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- POLÍTICAS PARA AUDIT_LOG
-- ============================================================================

-- Los administradores pueden ver todos los logs
CREATE POLICY "Admin puede ver todos los audit logs"
  ON audit_log FOR SELECT
  USING (auth.is_admin());

-- Los vendedores pueden ver logs relacionados con sus ventas
CREATE POLICY "Vendedor puede ver logs de sus ventas"
  ON audit_log FOR SELECT
  USING (
    auth.is_vendedor() AND (
      -- Logs donde el vendedor es el usuario que realizó la acción
      usuario_id = auth.uid() OR
      -- Logs de pedidos donde el vendedor es responsable
      (tabla_afectada = 'pedidos' AND 
       EXISTS (
         SELECT 1 FROM pedidos p 
         WHERE p.id::text = registro_id::text 
         AND p.vendedor_id = auth.uid()
       )) OR
      -- Logs de movimientos financieros de sus ventas
      (tabla_afectada = 'movimientos_financieros' AND
       EXISTS (
         SELECT 1 FROM movimientos_financieros mf
         WHERE mf.id::text = registro_id::text
         AND mf.usuario_id = auth.uid()
       ))
    )
  );

-- Los usuarios pueden ver sus propios logs
CREATE POLICY "Usuario puede ver sus propios audit logs"
  ON audit_log FOR SELECT
  USING (usuario_id = auth.uid());

-- Solo el sistema puede insertar logs (a través de funciones SECURITY DEFINER)
CREATE POLICY "Solo sistema puede insertar audit logs"
  ON audit_log FOR INSERT
  WITH CHECK (false); -- Bloqueado para usuarios, solo funciones del sistema

-- Nadie puede actualizar o eliminar logs (auditoría inmutable)
CREATE POLICY "Audit logs son inmutables"
  ON audit_log FOR UPDATE
  USING (false);

CREATE POLICY "Audit logs no se pueden eliminar"
  ON audit_log FOR DELETE
  USING (false);

-- ============================================================================
-- POLÍTICAS PARA MOVIMIENTOS_INVENTARIO
-- ============================================================================

-- Los administradores pueden ver todos los movimientos
CREATE POLICY "Admin puede ver todos los movimientos de inventario"
  ON movimientos_inventario FOR SELECT
  USING (auth.is_admin());

-- Los vendedores pueden ver movimientos relacionados con sus ventas
CREATE POLICY "Vendedor puede ver movimientos de sus ventas"
  ON movimientos_inventario FOR SELECT
  USING (
    auth.is_vendedor() AND (
      -- Movimientos de pedidos donde es vendedor
      (pedido_id IS NOT NULL AND 
       EXISTS (
         SELECT 1 FROM pedidos p 
         WHERE p.id = pedido_id 
         AND p.vendedor_id = auth.uid()
       )) OR
      -- Sus propios movimientos (si los hay)
      usuario_id = auth.uid()
    )
  );

-- Los usuarios pueden ver movimientos de sus pedidos
CREATE POLICY "Usuario puede ver movimientos de sus pedidos"
  ON movimientos_inventario FOR SELECT
  USING (
    pedido_id IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM pedidos p 
      WHERE p.id = pedido_id 
      AND p.user_id = auth.uid()
    )
  );

-- Solo el sistema puede insertar movimientos (a través de funciones)
CREATE POLICY "Solo sistema puede insertar movimientos de inventario"
  ON movimientos_inventario FOR INSERT
  WITH CHECK (false);

-- Los movimientos son inmutables
CREATE POLICY "Movimientos de inventario son inmutables"
  ON movimientos_inventario FOR UPDATE
  USING (false);

CREATE POLICY "Movimientos de inventario no se pueden eliminar"
  ON movimientos_inventario FOR DELETE
  USING (false);

-- ============================================================================
-- POLÍTICAS PARA MOVIMIENTOS_FINANCIEROS
-- ============================================================================

-- Los administradores pueden ver todos los movimientos financieros
CREATE POLICY "Admin puede ver todos los movimientos financieros"
  ON movimientos_financieros FOR SELECT
  USING (auth.is_admin());

-- Los vendedores pueden ver movimientos de sus ventas
CREATE POLICY "Vendedor puede ver movimientos de sus ventas"
  ON movimientos_financieros FOR SELECT
  USING (
    auth.is_vendedor() AND (
      -- Movimientos de pedidos donde es vendedor
      (pedido_id IS NOT NULL AND 
       EXISTS (
         SELECT 1 FROM pedidos p 
         WHERE p.id = pedido_id 
         AND p.vendedor_id = auth.uid()
       )) OR
      -- Sus propios movimientos
      usuario_id = auth.uid()
    )
  );

-- Los usuarios pueden ver sus propios movimientos financieros
CREATE POLICY "Usuario puede ver sus movimientos financieros"
  ON movimientos_financieros FOR SELECT
  USING (usuario_id = auth.uid());

-- Solo administradores pueden insertar/actualizar movimientos financieros
CREATE POLICY "Solo admin puede insertar movimientos financieros"
  ON movimientos_financieros FOR INSERT
  WITH CHECK (auth.is_admin());

CREATE POLICY "Solo admin puede actualizar movimientos financieros"
  ON movimientos_financieros FOR UPDATE
  USING (auth.is_admin());

-- Nadie puede eliminar movimientos financieros
CREATE POLICY "Movimientos financieros no se pueden eliminar"
  ON movimientos_financieros FOR DELETE
  USING (false);

-- ============================================================================
-- POLÍTICAS PARA MOVIMIENTOS_USUARIOS
-- ============================================================================

-- Los administradores pueden ver todos los movimientos de usuarios
CREATE POLICY "Admin puede ver todos los movimientos de usuarios"
  ON movimientos_usuarios FOR SELECT
  USING (auth.is_admin());

-- Los usuarios pueden ver sus propios movimientos
CREATE POLICY "Usuario puede ver sus propios movimientos"
  ON movimientos_usuarios FOR SELECT
  USING (usuario_id = auth.uid());

-- Solo el sistema puede insertar movimientos de usuarios
CREATE POLICY "Solo sistema puede insertar movimientos de usuarios"
  ON movimientos_usuarios FOR INSERT
  WITH CHECK (false);

-- Los movimientos de usuarios son inmutables
CREATE POLICY "Movimientos de usuarios son inmutables"
  ON movimientos_usuarios FOR UPDATE
  USING (false);

CREATE POLICY "Movimientos de usuarios no se pueden eliminar"
  ON movimientos_usuarios FOR DELETE
  USING (false);

-- ============================================================================
-- POLÍTICAS PARA ACTIVIDADES_NAVEGACION
-- ============================================================================

-- Los administradores pueden ver todas las actividades
CREATE POLICY "Admin puede ver todas las actividades de navegación"
  ON actividades_navegacion FOR SELECT
  USING (auth.is_admin());

-- Los vendedores pueden ver actividades de usuarios relacionados con sus ventas
CREATE POLICY "Vendedor puede ver actividades relacionadas con sus ventas"
  ON actividades_navegacion FOR SELECT
  USING (
    auth.is_vendedor() AND (
      -- Actividades de usuarios que han hecho pedidos con este vendedor
      usuario_id IN (
        SELECT DISTINCT p.user_id 
        FROM pedidos p 
        WHERE p.vendedor_id = auth.uid()
      ) OR
      -- Actividades relacionadas con pedidos donde es vendedor
      (pedido_id IS NOT NULL AND 
       EXISTS (
         SELECT 1 FROM pedidos p 
         WHERE p.id = pedido_id 
         AND p.vendedor_id = auth.uid()
       ))
    )
  );

-- Los usuarios pueden ver sus propias actividades
CREATE POLICY "Usuario puede ver sus propias actividades"
  ON actividades_navegacion FOR SELECT
  USING (usuario_id = auth.uid());

-- Solo el sistema puede insertar actividades
CREATE POLICY "Solo sistema puede insertar actividades de navegación"
  ON actividades_navegacion FOR INSERT
  WITH CHECK (false);

-- Las actividades son inmutables
CREATE POLICY "Actividades de navegación son inmutables"
  ON actividades_navegacion FOR UPDATE
  USING (false);

CREATE POLICY "Actividades de navegación no se pueden eliminar"
  ON actividades_navegacion FOR DELETE
  USING (false);

-- ============================================================================
-- POLÍTICAS PARA MOVIMIENTOS_PEDIDOS
-- ============================================================================

-- Los administradores pueden ver todos los movimientos de pedidos
CREATE POLICY "Admin puede ver todos los movimientos de pedidos"
  ON movimientos_pedidos FOR SELECT
  USING (auth.is_admin());

-- Los vendedores pueden ver movimientos de pedidos asignados a ellos
CREATE POLICY "Vendedor puede ver movimientos de sus pedidos"
  ON movimientos_pedidos FOR SELECT
  USING (
    auth.is_vendedor() AND (
      -- Pedidos donde es vendedor
      EXISTS (
        SELECT 1 FROM pedidos p 
        WHERE p.id = pedido_id 
        AND p.vendedor_id = auth.uid()
      ) OR
      -- Movimientos realizados por él
      usuario_id = auth.uid() OR
      vendedor_id = auth.uid()
    )
  );

-- Los usuarios pueden ver movimientos de sus pedidos
CREATE POLICY "Usuario puede ver movimientos de sus pedidos"
  ON movimientos_pedidos FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pedidos p 
      WHERE p.id = pedido_id 
      AND p.user_id = auth.uid()
    )
  );

-- Solo el sistema puede insertar movimientos de pedidos
CREATE POLICY "Solo sistema puede insertar movimientos de pedidos"
  ON movimientos_pedidos FOR INSERT
  WITH CHECK (false);

-- Los movimientos de pedidos son inmutables
CREATE POLICY "Movimientos de pedidos son inmutables"
  ON movimientos_pedidos FOR UPDATE
  USING (false);

CREATE POLICY "Movimientos de pedidos no se pueden eliminar"
  ON movimientos_pedidos FOR DELETE
  USING (false);

-- ============================================================================
-- FUNCIONES HELPER PARA AUDITORÍA CON SEGURIDAD
-- ============================================================================

-- Función para registrar actividad de navegación (solo para el sistema)
CREATE OR REPLACE FUNCTION registrar_actividad_navegacion(
  p_usuario_id UUID DEFAULT NULL,
  p_session_id TEXT DEFAULT NULL,
  p_pagina TEXT,
  p_ruta TEXT,
  p_metodo_http TEXT DEFAULT NULL,
  p_producto_id UUID DEFAULT NULL,
  p_categoria_id UUID DEFAULT NULL,
  p_pedido_id UUID DEFAULT NULL,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL,
  p_referrer TEXT DEFAULT NULL,
  p_tiempo_carga_ms INTEGER DEFAULT NULL,
  p_parametros_url JSONB DEFAULT NULL,
  p_datos_formulario JSONB DEFAULT NULL,
  p_errores TEXT[] DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_audit_id UUID;
  v_actividad_id UUID;
BEGIN
  -- Crear log de auditoría
  v_audit_id := crear_audit_log(
    'leer',
    'actividades_navegacion',
    NULL,
    'bajo',
    'exitoso',
    NULL,
    NULL,
    NULL,
    'Navegación: ' || p_pagina,
    jsonb_build_object(
      'ruta', p_ruta,
      'metodo_http', p_metodo_http,
      'producto_id', p_producto_id,
      'categoria_id', p_categoria_id,
      'tiempo_carga_ms', p_tiempo_carga_ms
    )
  );
  
  -- Insertar actividad
  INSERT INTO actividades_navegacion (
    usuario_id, session_id, pagina, ruta, metodo_http,
    producto_id, categoria_id, pedido_id, ip_address, user_agent,
    referrer, tiempo_carga_ms, parametros_url, datos_formulario,
    errores, audit_log_id
  ) VALUES (
    COALESCE(p_usuario_id, auth.uid()), p_session_id, p_pagina, p_ruta, p_metodo_http,
    p_producto_id, p_categoria_id, p_pedido_id, p_ip_address, p_user_agent,
    p_referrer, p_tiempo_carga_ms, p_parametros_url, p_datos_formulario,
    p_errores, v_audit_id
  ) RETURNING id INTO v_actividad_id;
  
  RETURN v_actividad_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para registrar movimiento de usuario (solo para el sistema)
CREATE OR REPLACE FUNCTION registrar_movimiento_usuario(
  p_usuario_id UUID,
  p_tipo_movimiento TEXT,
  p_datos_anteriores JSONB DEFAULT NULL,
  p_datos_nuevos JSONB DEFAULT NULL,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL,
  p_administrador_id UUID DEFAULT NULL,
  p_motivo TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_audit_id UUID;
  v_movimiento_id UUID;
BEGIN
  -- Crear log de auditoría
  v_audit_id := crear_audit_log(
    'actualizar',
    'movimientos_usuarios',
    p_usuario_id,
    'alto',
    'exitoso',
    p_datos_anteriores,
    p_datos_nuevos,
    NULL,
    'Movimiento de usuario: ' || p_tipo_movimiento,
    jsonb_build_object(
      'administrador_id', p_administrador_id,
      'motivo', p_motivo
    )
  );
  
  -- Insertar movimiento
  INSERT INTO movimientos_usuarios (
    usuario_id, tipo_movimiento, datos_anteriores, datos_nuevos,
    ip_address, user_agent, administrador_id, motivo, audit_log_id
  ) VALUES (
    p_usuario_id, p_tipo_movimiento, p_datos_anteriores, p_datos_nuevos,
    p_ip_address, p_user_agent, p_administrador_id, p_motivo, v_audit_id
  ) RETURNING id INTO v_movimiento_id;
  
  RETURN v_movimiento_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para registrar movimiento de pedido (solo para el sistema)
CREATE OR REPLACE FUNCTION registrar_movimiento_pedido(
  p_pedido_id UUID,
  p_tipo_movimiento TEXT,
  p_estado_anterior estado_pedido DEFAULT NULL,
  p_estado_nuevo estado_pedido DEFAULT NULL,
  p_datos_anteriores JSONB DEFAULT NULL,
  p_datos_nuevos JSONB DEFAULT NULL,
  p_item_pedido_id UUID DEFAULT NULL,
  p_vendedor_id UUID DEFAULT NULL,
  p_motivo TEXT DEFAULT NULL,
  p_observaciones TEXT DEFAULT NULL,
  p_fecha_estimada_anterior DATE DEFAULT NULL,
  p_fecha_estimada_nueva DATE DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_audit_id UUID;
  v_movimiento_id UUID;
BEGIN
  -- Crear log de auditoría
  v_audit_id := crear_audit_log(
    'actualizar',
    'movimientos_pedidos',
    p_pedido_id,
    'alto',
    'exitoso',
    p_datos_anteriores,
    p_datos_nuevos,
    NULL,
    'Movimiento de pedido: ' || p_tipo_movimiento,
    jsonb_build_object(
      'estado_anterior', p_estado_anterior,
      'estado_nuevo', p_estado_nuevo,
      'vendedor_id', p_vendedor_id,
      'motivo', p_motivo
    )
  );
  
  -- Insertar movimiento
  INSERT INTO movimientos_pedidos (
    pedido_id, usuario_id, tipo_movimiento, estado_anterior, estado_nuevo,
    datos_anteriores, datos_nuevos, item_pedido_id, vendedor_id,
    motivo, observaciones, fecha_estimada_anterior, fecha_estimada_nueva,
    audit_log_id
  ) VALUES (
    p_pedido_id, auth.uid(), p_tipo_movimiento, p_estado_anterior, p_estado_nuevo,
    p_datos_anteriores, p_datos_nuevos, p_item_pedido_id, p_vendedor_id,
    p_motivo, p_observaciones, p_fecha_estimada_anterior, p_fecha_estimada_nueva,
    v_audit_id
  ) RETURNING id INTO v_movimiento_id;
  
  RETURN v_movimiento_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para registrar movimiento financiero (solo para administradores)
CREATE OR REPLACE FUNCTION registrar_movimiento_financiero(
  p_usuario_id UUID DEFAULT NULL,
  p_pedido_id UUID DEFAULT NULL,
  p_tipo_movimiento TEXT,
  p_monto DECIMAL(15, 2),
  p_moneda TEXT DEFAULT 'USD',
  p_tipo_cambio DECIMAL(10, 4) DEFAULT 1.0,
  p_metodo_pago metodo_pago DEFAULT NULL,
  p_numero_transaccion TEXT DEFAULT NULL,
  p_banco TEXT DEFAULT NULL,
  p_fecha_transaccion TIMESTAMPTZ DEFAULT NULL,
  p_estado TEXT DEFAULT 'pendiente',
  p_descripcion TEXT DEFAULT NULL,
  p_referencia_externa TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_audit_id UUID;
  v_movimiento_id UUID;
BEGIN
  -- Verificar que el usuario sea administrador
  IF NOT auth.is_admin() THEN
    RAISE EXCEPTION 'Solo administradores pueden registrar movimientos financieros';
  END IF;
  
  -- Crear log de auditoría
  v_audit_id := crear_audit_log(
    'crear',
    'movimientos_financieros',
    NULL,
    'critico',
    'exitoso',
    NULL,
    jsonb_build_object(
      'tipo_movimiento', p_tipo_movimiento,
      'monto', p_monto,
      'moneda', p_moneda
    ),
    NULL,
    'Movimiento financiero: ' || p_tipo_movimiento,
    jsonb_build_object(
      'pedido_id', p_pedido_id,
      'metodo_pago', p_metodo_pago
    )
  );
  
  -- Insertar movimiento
  INSERT INTO movimientos_financieros (
    usuario_id, pedido_id, tipo_movimiento, monto, moneda, tipo_cambio,
    metodo_pago, numero_transaccion, banco, fecha_transaccion, estado,
    descripcion, referencia_externa, audit_log_id
  ) VALUES (
    p_usuario_id, p_pedido_id, p_tipo_movimiento, p_monto, p_moneda, p_tipo_cambio,
    p_metodo_pago, p_numero_transaccion, p_banco, p_fecha_transaccion, p_estado,
    p_descripcion, p_referencia_externa, v_audit_id
  ) RETURNING id INTO v_movimiento_id;
  
  RETURN v_movimiento_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- COMENTARIOS EN POLÍTICAS
-- ============================================================================

COMMENT ON POLICY "Admin puede ver todos los audit logs" ON audit_log IS 
'Los administradores tienen acceso completo a todos los logs de auditoría';

COMMENT ON POLICY "Usuario puede ver sus propios audit logs" ON audit_log IS 
'Los usuarios pueden ver solo sus propios logs de auditoría';

COMMENT ON POLICY "Solo sistema puede insertar audit logs" ON audit_log IS 
'Los logs de auditoría solo pueden ser creados por funciones del sistema';

-- ============================================================================
-- FINALIZACIÓN
-- ============================================================================

-- Mensaje de confirmación
DO $$
BEGIN
  RAISE NOTICE 'Políticas RLS para sistema de auditoría creadas exitosamente';
  RAISE NOTICE 'Políticas aplicadas: audit_log, movimientos_inventario, movimientos_financieros, movimientos_usuarios, actividades_navegacion, movimientos_pedidos';
  RAISE NOTICE 'Funciones seguras creadas: registrar_actividad_navegacion, registrar_movimiento_usuario, registrar_movimiento_pedido, registrar_movimiento_financiero';
END $$;
