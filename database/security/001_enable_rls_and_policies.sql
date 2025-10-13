-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES - ADELCA E-COMMERCE
-- ============================================================================
-- Este script habilita RLS y define políticas de seguridad para todas las tablas
-- Las políticas aseguran que los usuarios solo puedan acceder a sus propios datos
-- ============================================================================

-- ============================================================================
-- FUNCIONES HELPER PARA SEGURIDAD
-- ============================================================================

-- Función para verificar si el usuario es administrador
CREATE OR REPLACE FUNCTION auth.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT COALESCE(
      (SELECT raw_user_meta_data->>'role' = 'admin' 
       FROM auth.users 
       WHERE id = auth.uid()),
      false
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para verificar si el usuario es vendedor
CREATE OR REPLACE FUNCTION auth.is_vendedor()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT COALESCE(
      (SELECT raw_user_meta_data->>'role' IN ('admin', 'vendedor') 
       FROM auth.users 
       WHERE id = auth.uid()),
      false
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- TABLA: profiles
-- ============================================================================

-- Habilitar RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver su propio perfil
CREATE POLICY "Usuarios pueden ver su propio perfil"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Política: Los usuarios pueden actualizar su propio perfil
CREATE POLICY "Usuarios pueden actualizar su propio perfil"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Política: Los administradores pueden ver todos los perfiles
CREATE POLICY "Administradores pueden ver todos los perfiles"
ON profiles FOR SELECT
TO authenticated
USING (auth.is_admin());

-- Política: Los administradores pueden actualizar cualquier perfil
CREATE POLICY "Administradores pueden actualizar cualquier perfil"
ON profiles FOR UPDATE
TO authenticated
USING (auth.is_admin());

-- Política: Sistema puede insertar perfiles (trigger de registro)
CREATE POLICY "Sistema puede crear perfiles"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- ============================================================================
-- TABLA: direcciones
-- ============================================================================

ALTER TABLE direcciones ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver sus propias direcciones
CREATE POLICY "Usuarios pueden ver sus propias direcciones"
ON direcciones FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Política: Los usuarios pueden insertar sus propias direcciones
CREATE POLICY "Usuarios pueden crear sus propias direcciones"
ON direcciones FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden actualizar sus propias direcciones
CREATE POLICY "Usuarios pueden actualizar sus propias direcciones"
ON direcciones FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden eliminar sus propias direcciones
CREATE POLICY "Usuarios pueden eliminar sus propias direcciones"
ON direcciones FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Política: Administradores tienen acceso completo
CREATE POLICY "Administradores tienen acceso completo a direcciones"
ON direcciones FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: categorias (Solo lectura pública, escritura admin)
-- ============================================================================

ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden leer categorías (incluso usuarios no autenticados)
CREATE POLICY "Todos pueden leer categorías"
ON categorias FOR SELECT
TO public
USING (activo = true);

-- Política: Solo administradores pueden gestionar categorías
CREATE POLICY "Administradores pueden gestionar categorías"
ON categorias FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: productos (Solo lectura pública, escritura admin)
-- ============================================================================

ALTER TABLE productos ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden leer productos activos
CREATE POLICY "Todos pueden leer productos activos"
ON productos FOR SELECT
TO public
USING (activo = true);

-- Política: Administradores pueden ver todos los productos
CREATE POLICY "Administradores pueden ver todos los productos"
ON productos FOR SELECT
TO authenticated
USING (auth.is_admin());

-- Política: Solo administradores pueden gestionar productos
CREATE POLICY "Administradores pueden gestionar productos"
ON productos FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: especificaciones_tecnicas
-- ============================================================================

ALTER TABLE especificaciones_tecnicas ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden leer especificaciones
CREATE POLICY "Todos pueden leer especificaciones"
ON especificaciones_tecnicas FOR SELECT
TO public
USING (true);

-- Política: Solo administradores pueden gestionar especificaciones
CREATE POLICY "Administradores pueden gestionar especificaciones"
ON especificaciones_tecnicas FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: imagenes_producto
-- ============================================================================

ALTER TABLE imagenes_producto ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver imágenes
CREATE POLICY "Todos pueden ver imágenes de productos"
ON imagenes_producto FOR SELECT
TO public
USING (true);

-- Política: Solo administradores pueden gestionar imágenes
CREATE POLICY "Administradores pueden gestionar imágenes"
ON imagenes_producto FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: documentos_producto
-- ============================================================================

ALTER TABLE documentos_producto ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver documentos
CREATE POLICY "Todos pueden ver documentos de productos"
ON documentos_producto FOR SELECT
TO public
USING (true);

-- Política: Solo administradores pueden gestionar documentos
CREATE POLICY "Administradores pueden gestionar documentos"
ON documentos_producto FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: certificaciones_producto
-- ============================================================================

ALTER TABLE certificaciones_producto ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver certificaciones
CREATE POLICY "Todos pueden ver certificaciones"
ON certificaciones_producto FOR SELECT
TO public
USING (true);

-- Política: Solo administradores pueden gestionar certificaciones
CREATE POLICY "Administradores pueden gestionar certificaciones"
ON certificaciones_producto FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: inventarios (Solo lectura limitada)
-- ============================================================================

ALTER TABLE inventarios ENABLE ROW LEVEL SECURITY;

-- Política: Usuarios autenticados pueden ver disponibilidad
CREATE POLICY "Usuarios pueden ver inventario disponible"
ON inventarios FOR SELECT
TO authenticated
USING (true);

-- Política: Solo administradores y vendedores pueden gestionar inventario
CREATE POLICY "Administradores pueden gestionar inventario"
ON inventarios FOR ALL
TO authenticated
USING (auth.is_admin() OR auth.is_vendedor());

-- ============================================================================
-- TABLA: plantas_produccion
-- ============================================================================

ALTER TABLE plantas_produccion ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver plantas activas
CREATE POLICY "Todos pueden ver plantas activas"
ON plantas_produccion FOR SELECT
TO public
USING (activo = true);

-- Política: Solo administradores pueden gestionar plantas
CREATE POLICY "Administradores pueden gestionar plantas"
ON plantas_produccion FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: oficinas_comerciales
-- ============================================================================

ALTER TABLE oficinas_comerciales ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver oficinas activas
CREATE POLICY "Todos pueden ver oficinas activas"
ON oficinas_comerciales FOR SELECT
TO public
USING (activo = true);

-- Política: Solo administradores pueden gestionar oficinas
CREATE POLICY "Administradores pueden gestionar oficinas"
ON oficinas_comerciales FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: centros_acopio
-- ============================================================================

ALTER TABLE centros_acopio ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver centros activos
CREATE POLICY "Todos pueden ver centros de acopio activos"
ON centros_acopio FOR SELECT
TO public
USING (activo = true);

-- Política: Solo administradores pueden gestionar centros
CREATE POLICY "Administradores pueden gestionar centros"
ON centros_acopio FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: carritos
-- ============================================================================

ALTER TABLE carritos ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios solo pueden ver su propio carrito
CREATE POLICY "Usuarios pueden ver su propio carrito"
ON carritos FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Política: Los usuarios pueden crear su propio carrito
CREATE POLICY "Usuarios pueden crear su propio carrito"
ON carritos FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden actualizar su propio carrito
CREATE POLICY "Usuarios pueden actualizar su propio carrito"
ON carritos FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden eliminar su propio carrito
CREATE POLICY "Usuarios pueden eliminar su propio carrito"
ON carritos FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============================================================================
-- TABLA: items_carrito
-- ============================================================================

ALTER TABLE items_carrito ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver items de su carrito
CREATE POLICY "Usuarios pueden ver items de su carrito"
ON items_carrito FOR SELECT
TO authenticated
USING (
  carrito_id IN (
    SELECT id FROM carritos WHERE user_id = auth.uid()
  )
);

-- Política: Los usuarios pueden agregar items a su carrito
CREATE POLICY "Usuarios pueden agregar items a su carrito"
ON items_carrito FOR INSERT
TO authenticated
WITH CHECK (
  carrito_id IN (
    SELECT id FROM carritos WHERE user_id = auth.uid()
  )
);

-- Política: Los usuarios pueden actualizar items de su carrito
CREATE POLICY "Usuarios pueden actualizar items de su carrito"
ON items_carrito FOR UPDATE
TO authenticated
USING (
  carrito_id IN (
    SELECT id FROM carritos WHERE user_id = auth.uid()
  )
);

-- Política: Los usuarios pueden eliminar items de su carrito
CREATE POLICY "Usuarios pueden eliminar items de su carrito"
ON items_carrito FOR DELETE
TO authenticated
USING (
  carrito_id IN (
    SELECT id FROM carritos WHERE user_id = auth.uid()
  )
);

-- ============================================================================
-- TABLA: pedidos
-- ============================================================================

ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver sus propios pedidos
CREATE POLICY "Usuarios pueden ver sus propios pedidos"
ON pedidos FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Política: Los usuarios pueden crear sus propios pedidos
CREATE POLICY "Usuarios pueden crear sus propios pedidos"
ON pedidos FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden actualizar sus pedidos en estado cotización
CREATE POLICY "Usuarios pueden actualizar pedidos en cotización"
ON pedidos FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND estado = 'cotizacion')
WITH CHECK (auth.uid() = user_id);

-- Política: Vendedores y admins pueden ver todos los pedidos
CREATE POLICY "Vendedores pueden ver todos los pedidos"
ON pedidos FOR SELECT
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- Política: Vendedores y admins pueden actualizar cualquier pedido
CREATE POLICY "Vendedores pueden actualizar pedidos"
ON pedidos FOR UPDATE
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- ============================================================================
-- TABLA: items_pedido
-- ============================================================================

ALTER TABLE items_pedido ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver items de sus pedidos
CREATE POLICY "Usuarios pueden ver items de sus pedidos"
ON items_pedido FOR SELECT
TO authenticated
USING (
  pedido_id IN (
    SELECT id FROM pedidos WHERE user_id = auth.uid()
  )
);

-- Política: Los usuarios pueden agregar items a sus pedidos
CREATE POLICY "Usuarios pueden agregar items a sus pedidos"
ON items_pedido FOR INSERT
TO authenticated
WITH CHECK (
  pedido_id IN (
    SELECT id FROM pedidos WHERE user_id = auth.uid()
  )
);

-- Política: Vendedores pueden ver todos los items
CREATE POLICY "Vendedores pueden ver todos los items de pedidos"
ON items_pedido FOR SELECT
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- Política: Vendedores pueden gestionar items
CREATE POLICY "Vendedores pueden gestionar items de pedidos"
ON items_pedido FOR ALL
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- ============================================================================
-- TABLA: pagos
-- ============================================================================

ALTER TABLE pagos ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver pagos de sus pedidos
CREATE POLICY "Usuarios pueden ver pagos de sus pedidos"
ON pagos FOR SELECT
TO authenticated
USING (
  pedido_id IN (
    SELECT id FROM pedidos WHERE user_id = auth.uid()
  )
);

-- Política: Los usuarios pueden crear pagos para sus pedidos
CREATE POLICY "Usuarios pueden crear pagos para sus pedidos"
ON pagos FOR INSERT
TO authenticated
WITH CHECK (
  pedido_id IN (
    SELECT id FROM pedidos WHERE user_id = auth.uid()
  )
);

-- Política: Vendedores pueden gestionar todos los pagos
CREATE POLICY "Vendedores pueden gestionar pagos"
ON pagos FOR ALL
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- ============================================================================
-- TABLA: facturas
-- ============================================================================

ALTER TABLE facturas ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver facturas de sus pedidos
CREATE POLICY "Usuarios pueden ver facturas de sus pedidos"
ON facturas FOR SELECT
TO authenticated
USING (
  pedido_id IN (
    SELECT id FROM pedidos WHERE user_id = auth.uid()
  )
);

-- Política: Solo vendedores pueden crear facturas
CREATE POLICY "Vendedores pueden crear facturas"
ON facturas FOR INSERT
TO authenticated
WITH CHECK (auth.is_vendedor() OR auth.is_admin());

-- Política: Solo vendedores pueden actualizar facturas
CREATE POLICY "Vendedores pueden actualizar facturas"
ON facturas FOR UPDATE
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- ============================================================================
-- TABLA: envios
-- ============================================================================

ALTER TABLE envios ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver envíos de sus pedidos
CREATE POLICY "Usuarios pueden ver envíos de sus pedidos"
ON envios FOR SELECT
TO authenticated
USING (
  pedido_id IN (
    SELECT id FROM pedidos WHERE user_id = auth.uid()
  )
);

-- Política: Solo vendedores pueden gestionar envíos
CREATE POLICY "Vendedores pueden gestionar envíos"
ON envios FOR ALL
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- ============================================================================
-- TABLA: tracking_envio
-- ============================================================================

ALTER TABLE tracking_envio ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver tracking de sus envíos
CREATE POLICY "Usuarios pueden ver tracking de sus envíos"
ON tracking_envio FOR SELECT
TO authenticated
USING (
  envio_id IN (
    SELECT e.id FROM envios e
    INNER JOIN pedidos p ON e.pedido_id = p.id
    WHERE p.user_id = auth.uid()
  )
);

-- Política: Solo vendedores pueden crear tracking
CREATE POLICY "Vendedores pueden crear tracking"
ON tracking_envio FOR INSERT
TO authenticated
WITH CHECK (auth.is_vendedor() OR auth.is_admin());

-- ============================================================================
-- TABLA: resenas
-- ============================================================================

ALTER TABLE resenas ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver reseñas aprobadas
CREATE POLICY "Todos pueden ver reseñas aprobadas"
ON resenas FOR SELECT
TO public
USING (aprobado = true);

-- Política: Los usuarios pueden ver sus propias reseñas
CREATE POLICY "Usuarios pueden ver sus propias reseñas"
ON resenas FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Política: Los usuarios pueden crear reseñas
CREATE POLICY "Usuarios pueden crear reseñas"
ON resenas FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden actualizar sus propias reseñas
CREATE POLICY "Usuarios pueden actualizar sus propias reseñas"
ON resenas FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Política: Administradores pueden moderar todas las reseñas
CREATE POLICY "Administradores pueden moderar reseñas"
ON resenas FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: lista_deseos
-- ============================================================================

ALTER TABLE lista_deseos ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver su propia lista
CREATE POLICY "Usuarios pueden ver su lista de deseos"
ON lista_deseos FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Política: Los usuarios pueden agregar a su lista
CREATE POLICY "Usuarios pueden agregar a su lista de deseos"
ON lista_deseos FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden actualizar su lista
CREATE POLICY "Usuarios pueden actualizar su lista de deseos"
ON lista_deseos FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden eliminar de su lista
CREATE POLICY "Usuarios pueden eliminar de su lista de deseos"
ON lista_deseos FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============================================================================
-- TABLA: productos_vistos
-- ============================================================================

ALTER TABLE productos_vistos ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver su historial
CREATE POLICY "Usuarios pueden ver su historial de productos vistos"
ON productos_vistos FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Política: Sistema puede registrar visualizaciones
CREATE POLICY "Sistema puede registrar productos vistos"
ON productos_vistos FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- TABLA: tickets_soporte
-- ============================================================================

ALTER TABLE tickets_soporte ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver sus propios tickets
CREATE POLICY "Usuarios pueden ver sus propios tickets"
ON tickets_soporte FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Política: Los usuarios pueden crear tickets
CREATE POLICY "Usuarios pueden crear tickets"
ON tickets_soporte FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Política: Los usuarios pueden actualizar sus tickets abiertos
CREATE POLICY "Usuarios pueden actualizar sus tickets"
ON tickets_soporte FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND estado != 'cerrado')
WITH CHECK (auth.uid() = user_id);

-- Política: Vendedores y admins pueden ver todos los tickets
CREATE POLICY "Soporte puede ver todos los tickets"
ON tickets_soporte FOR SELECT
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- Política: Vendedores y admins pueden gestionar tickets
CREATE POLICY "Soporte puede gestionar tickets"
ON tickets_soporte FOR ALL
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- ============================================================================
-- TABLA: mensajes_ticket
-- ============================================================================

ALTER TABLE mensajes_ticket ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver mensajes de sus tickets
CREATE POLICY "Usuarios pueden ver mensajes de sus tickets"
ON mensajes_ticket FOR SELECT
TO authenticated
USING (
  ticket_id IN (
    SELECT id FROM tickets_soporte WHERE user_id = auth.uid()
  ) AND es_interno = false
);

-- Política: Los usuarios pueden crear mensajes en sus tickets
CREATE POLICY "Usuarios pueden crear mensajes en sus tickets"
ON mensajes_ticket FOR INSERT
TO authenticated
WITH CHECK (
  ticket_id IN (
    SELECT id FROM tickets_soporte WHERE user_id = auth.uid()
  ) AND auth.uid() = user_id
);

-- Política: Soporte puede ver todos los mensajes (incluidos internos)
CREATE POLICY "Soporte puede ver todos los mensajes"
ON mensajes_ticket FOR SELECT
TO authenticated
USING (auth.is_vendedor() OR auth.is_admin());

-- Política: Soporte puede crear mensajes
CREATE POLICY "Soporte puede crear mensajes"
ON mensajes_ticket FOR INSERT
TO authenticated
WITH CHECK (auth.is_vendedor() OR auth.is_admin());

-- ============================================================================
-- TABLA: promociones
-- ============================================================================

ALTER TABLE promociones ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver promociones activas
CREATE POLICY "Todos pueden ver promociones activas"
ON promociones FOR SELECT
TO public
USING (activo = true AND fecha_inicio <= NOW() AND fecha_fin >= NOW());

-- Política: Solo administradores pueden gestionar promociones
CREATE POLICY "Administradores pueden gestionar promociones"
ON promociones FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLA: banners
-- ============================================================================

ALTER TABLE banners ENABLE ROW LEVEL SECURITY;

-- Política: Todos pueden ver banners activos
CREATE POLICY "Todos pueden ver banners activos"
ON banners FOR SELECT
TO public
USING (activo = true);

-- Política: Solo administradores pueden gestionar banners
CREATE POLICY "Administradores pueden gestionar banners"
ON banners FOR ALL
TO authenticated
USING (auth.is_admin());

-- ============================================================================
-- TABLAS DE CONFIGURACIÓN (Solo administradores)
-- ============================================================================

ALTER TABLE configuracion_sistema ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Solo administradores pueden gestionar configuración del sistema"
ON configuracion_sistema FOR ALL
TO authenticated
USING (auth.is_admin());

ALTER TABLE configuracion_impuesto ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Todos pueden leer configuración de impuestos"
ON configuracion_impuesto FOR SELECT TO public USING (activo = true);
CREATE POLICY "Solo administradores pueden gestionar impuestos"
ON configuracion_impuesto FOR ALL TO authenticated USING (auth.is_admin());

ALTER TABLE zonas_envio ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Todos pueden leer zonas de envío activas"
ON zonas_envio FOR SELECT TO public USING (activo = true);
CREATE POLICY "Solo administradores pueden gestionar zonas"
ON zonas_envio FOR ALL TO authenticated USING (auth.is_admin());

-- ============================================================================
-- COMENTARIOS Y FINALIZACIÓN
-- ============================================================================

COMMENT ON FUNCTION auth.is_admin() IS 'Verifica si el usuario actual tiene rol de administrador';
COMMENT ON FUNCTION auth.is_vendedor() IS 'Verifica si el usuario actual es vendedor o administrador';

-- Mensaje de confirmación
DO $$
BEGIN
  RAISE NOTICE '✅ RLS habilitado y políticas creadas exitosamente para ADELCA E-commerce';
  RAISE NOTICE '🔒 Todas las tablas ahora están protegidas con Row Level Security';
  RAISE NOTICE '👥 Recuerda asignar roles a los usuarios en sus metadata';
END $$;

