# ⚡ Guía Rápida: Implementar Seguridad RLS en 5 Minutos

## 🎯 Objetivo
Habilitar Row Level Security y proteger tu base de datos ADELCA en ~5 minutos.

---

## 📝 Checklist Pre-requisitos

Antes de empezar, asegúrate de tener:

- [x] Base de datos creada en Supabase (tablas del schema)
- [x] Datos de prueba cargados (plantas, categorías, productos)
- [x] Acceso al Supabase Dashboard
- [x] Una cuenta de usuario registrada en la app

---

## 🚀 Paso 1: Habilitar RLS (2 minutos)

### 1.1 Abre Supabase SQL Editor

```
1. Ve a: https://supabase.com/dashboard
2. Selecciona tu proyecto ADELCA
3. Click en "SQL Editor" en el menú lateral
4. Click en "New query"
```

### 1.2 Ejecuta el Script Principal

**Copia TODO el contenido de este archivo:**
```
database/security/001_enable_rls_and_policies.sql
```

**Pégalo en el SQL Editor y presiona "Run"**

✅ **Resultado esperado:**
```
✅ RLS habilitado y políticas creadas exitosamente
🔒 Todas las tablas ahora están protegidas con Row Level Security
👥 Recuerda asignar roles a los usuarios en sus metadata
```

---

## 🔑 Paso 2: Crear Funciones de Roles (1 minuto)

### 2.1 Nueva Query en SQL Editor

```
Click en "New query" de nuevo
```

### 2.2 Ejecuta el Script de Roles

**Copia TODO el contenido de este archivo:**
```
database/security/002_assign_user_roles.sql
```

**Pégalo y presiona "Run"**

✅ **Resultado esperado:**
```
✅ Funciones de gestión de roles creadas exitosamente
📋 Usa SELECT * FROM public.list_all_users_with_roles() para ver usuarios
👤 Usa SELECT public.assign_user_role(email, rol) para asignar roles
```

---

## 👤 Paso 3: Asignar Tu Rol de Admin (1 minuto)

### 3.1 Regístrate en la App (si aún no lo hiciste)

```
1. Abre: http://localhost:3001/sign-up
2. Regístrate con tu email
3. Verifica tu email
4. Confirma que puedes iniciar sesión
```

### 3.2 Asignar Rol de Admin

En Supabase SQL Editor, ejecuta:

```sql
-- ⚠️ IMPORTANTE: Cambia 'tu-email@adelca.com' por tu email real
SELECT public.assign_user_role('tu-email@adelca.com', 'admin');
```

✅ **Resultado esperado:**
```
✅ Rol "admin" asignado exitosamente a tu-email@adelca.com
```

---

## ✅ Paso 4: Verificar (1 minuto)

### 4.1 Ver Tu Rol

```sql
-- Cambia por tu email
SELECT * FROM public.get_user_role('tu-email@adelca.com');
```

**Debe mostrar:**
| email | role | full_name | created_at |
|-------|------|-----------|------------|
| tu-email@adelca.com | admin | Tu Nombre | 2024-... |

### 4.2 Ver Todos los Usuarios

```sql
SELECT * FROM public.list_all_users_with_roles();
```

**Debe mostrar todos los usuarios registrados con sus roles**

### 4.3 Verificar RLS Habilitado

```sql
-- Ver todas las tablas con RLS
SELECT 
  tablename,
  CASE WHEN rowsecurity THEN '✅ Habilitado' ELSE '❌ Deshabilitado' END as rls_status
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;
```

**Todas deben mostrar "✅ Habilitado"**

---

## 🧪 Paso 5: Probar Seguridad (Opcional - 2 minutos)

### Test 1: Como Usuario Normal

1. Crea otra cuenta en la app (usuario normal)
2. En Supabase SQL Editor, autentícate como ese usuario
3. Ejecuta:

```sql
SELECT * FROM pedidos;
-- ✅ Solo debe ver sus propios pedidos (o ninguno si no tiene)

SELECT * FROM productos;
-- ✅ Debe ver todos los productos (catálogo público)
```

### Test 2: Como Admin

1. Autentícate como tu cuenta de admin
2. Ejecuta:

```sql
SELECT * FROM pedidos;
-- ✅ Debe ver TODOS los pedidos de todos los usuarios

SELECT * FROM profiles;
-- ✅ Debe ver todos los perfiles

UPDATE productos SET precio_base = 150 WHERE codigo_producto = 'BAR-8MM-6M';
-- ✅ Debe poder modificar productos
```

---

## 🎓 Comandos Útiles para Copiar

### Asignar Roles

```sql
-- Admin (acceso total)
SELECT public.assign_user_role('admin@adelca.com', 'admin');

-- Vendedor (ventas y soporte)
SELECT public.assign_user_role('vendedor@adelca.com', 'vendedor');

-- Cliente (default - no necesita asignación)
-- Los usuarios se registran como clientes automáticamente
```

### Consultar Información

```sql
-- Ver un usuario específico
SELECT * FROM public.get_user_role('email@usuario.com');

-- Listar todos los usuarios
SELECT * FROM public.list_all_users_with_roles();

-- Ver solo admins
SELECT * FROM public.list_all_users_with_roles() WHERE role = 'admin';

-- Ver solo vendedores
SELECT * FROM public.list_all_users_with_roles() WHERE role = 'vendedor';

-- Contar usuarios por rol
SELECT role, COUNT(*) as total
FROM public.list_all_users_with_roles()
GROUP BY role;
```

### Verificar Seguridad

```sql
-- Ver tu ID de usuario autenticado
SELECT auth.uid();

-- Ver todas las políticas
SELECT tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename;

-- Ver tablas con RLS
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';

-- Verificar si eres admin
SELECT auth.is_admin();

-- Verificar si eres vendedor
SELECT auth.is_vendedor();
```

---

## 🐛 Solución Rápida de Problemas

### Problema 1: "permission denied for table X"

```sql
-- Solución: Verifica que RLS está habilitado
ALTER TABLE nombre_tabla ENABLE ROW LEVEL SECURITY;

-- Luego re-ejecuta el script de políticas
```

### Problema 2: "Usuario no puede ver sus propios datos"

```sql
-- Verifica autenticación
SELECT auth.uid(); -- No debe ser NULL

-- Verifica políticas de la tabla
SELECT * FROM pg_policies WHERE tablename = 'nombre_tabla';
```

### Problema 3: "Admin no tiene acceso"

```sql
-- Re-asigna el rol
SELECT public.assign_user_role('tu-email@adelca.com', 'admin');

-- Verifica
SELECT raw_user_meta_data->>'role' 
FROM auth.users 
WHERE email = 'tu-email@adelca.com';
-- Debe retornar 'admin'
```

### Problema 4: "Función no existe"

```sql
-- Re-ejecuta el script de funciones
-- database/security/002_assign_user_roles.sql
```

---

## 📋 Checklist Final

Marca cuando completes cada paso:

- [ ] ✅ Script RLS ejecutado (`001_enable_rls_and_policies.sql`)
- [ ] ✅ Script de roles ejecutado (`002_assign_user_roles.sql`)
- [ ] ✅ Cuenta de admin registrada en la app
- [ ] ✅ Rol de admin asignado a tu cuenta
- [ ] ✅ Verificado que RLS está habilitado en todas las tablas
- [ ] ✅ Verificado que puedes ver todos los datos como admin
- [ ] ✅ Probado con usuario normal (ve solo sus datos)
- [ ] ✅ Documentación leída (`RLS_SECURITY_DOCUMENTATION.md`)

---

## 🎉 ¡Completado!

Si todos los checks están marcados, tu seguridad RLS está lista.

**Tiempo total: ~5-10 minutos** ⚡

---

## 📚 Siguiente Paso

Lee la documentación completa para entender todo el sistema:

```
📖 RLS_SECURITY_DOCUMENTATION.md
```

---

## 💡 Resumen de Seguridad Implementada

✅ **60+ políticas** de Row Level Security  
✅ **3 roles** de usuario (Cliente, Vendedor, Admin)  
✅ **Protección automática** en cada consulta  
✅ **Aislamiento de datos** entre usuarios  
✅ **Funciones helper** para gestión  

---

**🔒 Tu base de datos ADELCA está ahora protegida con seguridad empresarial**

*¿Problemas? Revisa: `RLS_SECURITY_DOCUMENTATION.md` sección "Solución de Problemas"*

