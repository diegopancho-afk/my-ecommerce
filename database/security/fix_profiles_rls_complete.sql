-- ============================================================================
-- CORRECCIÓN COMPLETA DE POLÍTICAS RLS PARA TABLA PROFILES
-- ============================================================================
-- Este script primero crea las funciones necesarias y luego las políticas RLS
-- ============================================================================

-- ============================================================================
-- CREAR FUNCIONES HELPER PARA SEGURIDAD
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
-- CORREGIR POLÍTICAS RLS PARA TABLA PROFILES
-- ============================================================================

-- Eliminar políticas existentes que puedan estar causando conflictos
DROP POLICY IF EXISTS "Usuarios pueden actualizar su propio perfil" ON profiles;
DROP POLICY IF EXISTS "Sistema puede crear perfiles" ON profiles;
DROP POLICY IF EXISTS "Administradores pueden actualizar cualquier perfil" ON profiles;
DROP POLICY IF EXISTS "Usuarios pueden crear su propio perfil" ON profiles;
DROP POLICY IF EXISTS "Administradores pueden crear cualquier perfil" ON profiles;

-- Recrear políticas correctas

-- Política: Los usuarios pueden insertar su propio perfil
CREATE POLICY "Usuarios pueden crear su propio perfil"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- Política: Los usuarios pueden actualizar su propio perfil
CREATE POLICY "Usuarios pueden actualizar su propio perfil"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Política: Los administradores pueden insertar cualquier perfil
CREATE POLICY "Administradores pueden crear cualquier perfil"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.is_admin());

-- Política: Los administradores pueden actualizar cualquier perfil
CREATE POLICY "Administradores pueden actualizar cualquier perfil"
ON profiles FOR UPDATE
TO authenticated
USING (auth.is_admin());

-- Verificar que RLS está habilitado
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
