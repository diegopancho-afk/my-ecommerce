# 🔒 Scripts de Seguridad - ADELCA E-commerce

## 📁 Archivos en este Directorio

### 1. `001_enable_rls_and_policies.sql`
**Propósito:** Habilita Row Level Security y crea todas las políticas de seguridad.

**Contenido:**
- ✅ Funciones helper (`is_admin()`, `is_vendedor()`)
- ✅ Habilitación de RLS en todas las tablas
- ✅ Políticas para cada tabla según roles
- ✅ Protección de datos sensibles

**Ejecutar:** Una sola vez después de crear las tablas.

### 2. `002_assign_user_roles.sql`
**Propósito:** Crea funciones para gestionar roles de usuarios.

**Contenido:**
- ✅ Función para asignar roles
- ✅ Función para ver roles
- ✅ Función para listar usuarios
- ✅ Ejemplos de uso

**Ejecutar:** Una sola vez después del script 001.

---

## 🚀 Guía de Instalación Rápida

### Paso 1: Crear las Tablas (Si aún no lo hiciste)

```sql
-- Ejecuta primero:
-- database/migrations/001_create_adelca_schema.sql
```

### Paso 2: Habilitar RLS

```sql
-- En Supabase SQL Editor, ejecuta:
-- database/security/001_enable_rls_and_policies.sql
```

**Resultado esperado:**
```
✅ RLS habilitado y políticas creadas exitosamente
🔒 Todas las tablas ahora están protegidas
```

### Paso 3: Crear Funciones de Gestión de Roles

```sql
-- En Supabase SQL Editor, ejecuta:
-- database/security/002_assign_user_roles.sql
```

**Resultado esperado:**
```
✅ Funciones de gestión de roles creadas
📋 Usa SELECT * FROM list_all_users_with_roles()
```

### Paso 4: Asignar Rol de Admin a Tu Cuenta

```sql
-- 1. Primero regístrate en la app: http://localhost:3001/sign-up
-- 2. Luego ejecuta:

SELECT public.assign_user_role('tu-email@adelca.com', 'admin');

-- Resultado: ✅ Rol "admin" asignado exitosamente
```

### Paso 5: Verificar

```sql
-- Ver todos los usuarios y sus roles
SELECT * FROM public.list_all_users_with_roles();

-- Ver tu rol específico
SELECT * FROM public.get_user_role('tu-email@adelca.com');
```

---

## 🎯 Uso Común

### Asignar Roles

```sql
-- Admin
SELECT public.assign_user_role('admin@adelca.com', 'admin');

-- Vendedor
SELECT public.assign_user_role('vendedor@adelca.com', 'vendedor');

-- Cliente (por defecto, no necesita asignación)
-- Los usuarios registrados son clientes automáticamente
```

### Consultar Roles

```sql
-- Ver un usuario específico
SELECT * FROM public.get_user_role('usuario@adelca.com');

-- Ver todos los usuarios
SELECT * FROM public.list_all_users_with_roles();

-- Ver solo admins
SELECT * FROM public.list_all_users_with_roles()
WHERE role = 'admin';

-- Ver solo vendedores
SELECT * FROM public.list_all_users_with_roles()
WHERE role = 'vendedor';
```

---

## 🧪 Pruebas de Seguridad

### Test 1: Usuario Normal

```sql
-- Conectado como usuario normal
-- Solo debe ver sus propios pedidos
SELECT * FROM pedidos;
-- ✅ Solo ve sus pedidos

-- Intenta ver pedidos de otros
SELECT * FROM pedidos WHERE user_id != auth.uid();
-- ✅ No retorna nada (RLS bloquea)
```

### Test 2: Admin

```sql
-- Conectado como admin
-- Debe ver todos los pedidos
SELECT * FROM pedidos;
-- ✅ Ve todos los pedidos

-- Debe poder modificar productos
UPDATE productos SET precio_base = 100 WHERE id = 'xxx';
-- ✅ Funciona
```

### Test 3: Vendedor

```sql
-- Conectado como vendedor
-- Debe ver todos los pedidos
SELECT * FROM pedidos;
-- ✅ Ve todos los pedidos

-- Debe poder actualizar pedidos
UPDATE pedidos SET estado = 'confirmado' WHERE id = 'xxx';
-- ✅ Funciona

-- NO debe poder modificar productos
UPDATE productos SET precio_base = 100 WHERE id = 'xxx';
-- ❌ Bloqueado por RLS
```

---

## 📊 Políticas por Tabla (Resumen)

| Tabla | Lectura | Escritura | Restricción |
|-------|---------|-----------|-------------|
| `profiles` | Usuario + Admin | Usuario + Admin | Solo propios datos |
| `direcciones` | Usuario + Admin | Usuario + Admin | Solo propios datos |
| `productos` | Público | Admin | Catálogo público |
| `categorias` | Público | Admin | Catálogo público |
| `carritos` | Usuario | Usuario | Solo propio carrito |
| `pedidos` | Usuario + Vendedor + Admin | Usuario + Vendedor + Admin | Según rol |
| `pagos` | Usuario + Vendedor + Admin | Usuario + Vendedor + Admin | Según rol |
| `facturas` | Usuario + Vendedor + Admin | Vendedor + Admin | Según rol |
| `envios` | Usuario + Vendedor + Admin | Vendedor + Admin | Según rol |
| `resenas` | Público (aprobadas) | Usuario + Admin | Moderadas |
| `lista_deseos` | Usuario | Usuario | Solo propia lista |
| `tickets_soporte` | Usuario + Vendedor + Admin | Usuario + Vendedor + Admin | Según rol |

---

## 🔧 Mantenimiento

### Agregar Nueva Política

Si creas una nueva tabla:

```sql
-- 1. Habilitar RLS
ALTER TABLE nueva_tabla ENABLE ROW LEVEL SECURITY;

-- 2. Crear política de lectura
CREATE POLICY "Usuarios pueden ver sus propios datos"
ON nueva_tabla FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 3. Crear política de escritura
CREATE POLICY "Usuarios pueden crear sus propios datos"
ON nueva_tabla FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);
```

### Modificar Política Existente

```sql
-- 1. Eliminar política antigua
DROP POLICY "nombre_politica_vieja" ON nombre_tabla;

-- 2. Crear nueva política
CREATE POLICY "nombre_politica_nueva"
ON nombre_tabla FOR SELECT
TO authenticated
USING (nueva_condicion);
```

### Deshabilitar Temporalmente RLS (Solo para debugging)

```sql
-- ⚠️ NUNCA en producción
ALTER TABLE nombre_tabla DISABLE ROW LEVEL SECURITY;

-- Para volver a habilitar
ALTER TABLE nombre_tabla ENABLE ROW LEVEL SECURITY;
```

---

## 🚨 Advertencias Importantes

### ⚠️ NUNCA

1. **NUNCA** deshabilites RLS en producción
2. **NUNCA** uses `USING (true)` sin restricciones
3. **NUNCA** confíes solo en validación frontend
4. **NUNCA** compartas credenciales de admin

### ✅ SIEMPRE

1. **SIEMPRE** prueba políticas antes de producción
2. **SIEMPRE** usa roles específicos
3. **SIEMPRE** documenta cambios de seguridad
4. **SIEMPRE** revisa logs de acceso

---

## 📚 Documentación Relacionada

- Ver: `RLS_SECURITY_DOCUMENTATION.md` - Documentación completa
- Ver: `AUTH_DOCUMENTATION.md` - Sistema de autenticación
- Ver: `database/README.md` - Esquema de base de datos

---

## 🆘 Ayuda

### Problema: Políticas no funcionan

**Solución:**
```sql
-- Verifica que RLS esté habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Verifica políticas
SELECT * FROM pg_policies 
WHERE tablename = 'tu_tabla';
```

### Problema: Usuario no puede acceder a sus datos

**Solución:**
```sql
-- Verifica autenticación
SELECT auth.uid(); -- No debe ser NULL

-- Verifica rol
SELECT * FROM public.get_user_role('email@usuario.com');
```

### Problema: Admin no tiene acceso completo

**Solución:**
```sql
-- Re-asigna el rol
SELECT public.assign_user_role('admin@adelca.com', 'admin');

-- Verifica
SELECT raw_user_meta_data->>'role' 
FROM auth.users 
WHERE email = 'admin@adelca.com';
-- Debe retornar 'admin'
```

---

## ✅ Checklist de Seguridad

Antes de ir a producción:

- [ ] ✅ RLS habilitado en todas las tablas
- [ ] ✅ Políticas creadas y probadas
- [ ] ✅ Roles asignados correctamente
- [ ] ✅ Admin configurado
- [ ] ✅ Pruebas de seguridad realizadas
- [ ] ✅ Logs de auditoría revisados
- [ ] ✅ Documentación actualizada
- [ ] ✅ Backup de base de datos realizado

---

**🔒 Tu base de datos ADELCA está protegida con Row Level Security**

*Última actualización: 2024*

