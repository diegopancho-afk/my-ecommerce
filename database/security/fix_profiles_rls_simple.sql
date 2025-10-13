-- ============================================================================
-- CORRECCIÓN SIMPLE DE POLÍTICAS RLS PARA TABLA PROFILES
-- ============================================================================
-- Este script corrige las políticas RLS sin crear funciones en el esquema auth
-- ============================================================================

-- Eliminar políticas existentes que puedan estar causando conflictos
DROP POLICY IF EXISTS "Usuarios pueden actualizar su propio perfil" ON profiles;
DROP POLICY IF EXISTS "Sistema puede crear perfiles" ON profiles;
DROP POLICY IF EXISTS "Administradores pueden actualizar cualquier perfil" ON profiles;
DROP POLICY IF EXISTS "Usuarios pueden crear su propio perfil" ON profiles;
DROP POLICY IF EXISTS "Administradores pueden crear cualquier perfil" ON profiles;
DROP POLICY IF EXISTS "Usuarios pueden ver su propio perfil" ON profiles;
DROP POLICY IF EXISTS "Administradores pueden ver todos los perfiles" ON profiles;

-- Recrear políticas correctas (sin funciones de admin por ahora)

-- Política: Los usuarios pueden ver su propio perfil
CREATE POLICY "Usuarios pueden ver su propio perfil"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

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

-- Verificar que RLS está habilitado
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
