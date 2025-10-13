-- ============================================================================
-- CORRECCIÓN DE POLÍTICAS RLS PARA TABLA PROFILES
-- ============================================================================
-- Este script corrige las políticas RLS para permitir que los usuarios
-- puedan crear y actualizar sus propios perfiles correctamente
-- ============================================================================

-- Eliminar políticas existentes que puedan estar causando conflictos
DROP POLICY IF EXISTS "Usuarios pueden actualizar su propio perfil" ON profiles;
DROP POLICY IF EXISTS "Sistema puede crear perfiles" ON profiles;
DROP POLICY IF EXISTS "Administradores pueden actualizar cualquier perfil" ON profiles;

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
