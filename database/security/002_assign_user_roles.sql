-- ============================================================================
-- GESTIÓN DE ROLES DE USUARIO - ADELCA E-COMMERCE
-- ============================================================================
-- Este script permite asignar roles a usuarios existentes
-- ============================================================================

-- ============================================================================
-- FUNCIÓN PARA ASIGNAR ROL A USUARIO
-- ============================================================================

CREATE OR REPLACE FUNCTION public.assign_user_role(
  user_email TEXT,
  user_role TEXT
)
RETURNS TEXT AS $$
DECLARE
  user_id UUID;
BEGIN
  -- Validar que el rol sea válido
  IF user_role NOT IN ('admin', 'vendedor', 'cliente') THEN
    RAISE EXCEPTION 'Rol inválido. Debe ser: admin, vendedor o cliente';
  END IF;

  -- Buscar el usuario por email
  SELECT id INTO user_id
  FROM auth.users
  WHERE email = user_email;

  IF user_id IS NULL THEN
    RAISE EXCEPTION 'Usuario con email % no encontrado', user_email;
  END IF;

  -- Actualizar el rol en los metadatos del usuario
  UPDATE auth.users
  SET raw_user_meta_data = 
    COALESCE(raw_user_meta_data, '{}'::jsonb) || 
    jsonb_build_object('role', user_role)
  WHERE id = user_id;

  RETURN format('✅ Rol "%s" asignado exitosamente a %s', user_role, user_email);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FUNCIÓN PARA VER ROL DE USUARIO
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_user_role(user_email TEXT)
RETURNS TABLE(
  email TEXT,
  role TEXT,
  full_name TEXT,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.email::TEXT,
    COALESCE(u.raw_user_meta_data->>'role', 'cliente')::TEXT as role,
    COALESCE(u.raw_user_meta_data->>'full_name', 'N/A')::TEXT as full_name,
    u.created_at
  FROM auth.users u
  WHERE u.email = user_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FUNCIÓN PARA LISTAR TODOS LOS USUARIOS CON SUS ROLES
-- ============================================================================

CREATE OR REPLACE FUNCTION public.list_all_users_with_roles()
RETURNS TABLE(
  email TEXT,
  role TEXT,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.email::TEXT,
    COALESCE(u.raw_user_meta_data->>'role', 'cliente')::TEXT as role,
    COALESCE(u.raw_user_meta_data->>'full_name', 'N/A')::TEXT as full_name,
    COALESCE(u.raw_user_meta_data->>'phone', 'N/A')::TEXT as phone,
    u.created_at
  FROM auth.users u
  ORDER BY u.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- EJEMPLOS DE USO
-- ============================================================================

-- EJEMPLO 1: Asignar rol de administrador
-- SELECT public.assign_user_role('admin@adelca.com', 'admin');

-- EJEMPLO 2: Asignar rol de vendedor
-- SELECT public.assign_user_role('vendedor@adelca.com', 'vendedor');

-- EJEMPLO 3: Ver el rol de un usuario
-- SELECT * FROM public.get_user_role('admin@adelca.com');

-- EJEMPLO 4: Listar todos los usuarios y sus roles
-- SELECT * FROM public.list_all_users_with_roles();

-- ============================================================================
-- CREAR USUARIOS ADMINISTRATIVOS INICIALES (OPCIONAL)
-- ============================================================================

-- NOTA: Estos usuarios deben registrarse primero a través de la aplicación
-- Luego ejecuta estos comandos para asignarles roles:

/*
-- Asignar rol de admin al primer usuario (ajusta el email)
SELECT public.assign_user_role('tu-email@adelca.com', 'admin');

-- Crear usuarios de prueba para vendedores
SELECT public.assign_user_role('vendedor1@adelca.com', 'vendedor');
SELECT public.assign_user_role('vendedor2@adelca.com', 'vendedor');
*/

-- ============================================================================
-- PERMISOS PARA FUNCIONES
-- ============================================================================

-- Solo usuarios autenticados pueden ejecutar estas funciones
GRANT EXECUTE ON FUNCTION public.assign_user_role TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_all_users_with_roles TO authenticated;

-- ============================================================================
-- COMENTARIOS
-- ============================================================================

COMMENT ON FUNCTION public.assign_user_role IS 
  'Asigna un rol (admin, vendedor, cliente) a un usuario por su email';

COMMENT ON FUNCTION public.get_user_role IS 
  'Obtiene el rol y datos básicos de un usuario por su email';

COMMENT ON FUNCTION public.list_all_users_with_roles IS 
  'Lista todos los usuarios registrados con sus roles asignados';

-- Mensaje de confirmación
DO $$
BEGIN
  RAISE NOTICE '✅ Funciones de gestión de roles creadas exitosamente';
  RAISE NOTICE '📋 Usa SELECT * FROM public.list_all_users_with_roles() para ver usuarios';
  RAISE NOTICE '👤 Usa SELECT public.assign_user_role(email, rol) para asignar roles';
END $$;

