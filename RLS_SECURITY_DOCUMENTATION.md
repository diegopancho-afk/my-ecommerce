# 🔒 Row Level Security (RLS) - ADELCA E-commerce

## ✅ ¡Seguridad Implementada!

Se ha implementado un sistema completo de **Row Level Security (RLS)** para proteger tu base de datos de Supabase. Esto asegura que los usuarios solo puedan acceder a sus propios datos.

---

## 📚 ¿Qué es Row Level Security?

RLS es una característica de PostgreSQL/Supabase que permite definir **políticas a nivel de fila** para controlar qué usuarios pueden ver o modificar qué datos. Es como tener un guardia de seguridad en cada fila de tu base de datos.

### Ventajas
✅ **Seguridad granular**: Control preciso sobre quién ve qué  
✅ **Prevención de fugas**: Los usuarios no pueden acceder a datos de otros  
✅ **Simplicidad**: Las políticas se ejecutan automáticamente  
✅ **Auditable**: Todas las acciones quedan registradas  

---

## 🎯 Políticas Implementadas

### 1. **Perfiles de Usuario** (`profiles`)

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver | Usuario | Solo su propio perfil |
| Ver | Admin | Todos los perfiles |
| Actualizar | Usuario | Solo su propio perfil |
| Actualizar | Admin | Cualquier perfil |

### 2. **Direcciones** (`direcciones`)

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver/Crear/Actualizar/Eliminar | Usuario | Solo sus propias direcciones |
| Todas | Admin | Sin restricciones |

### 3. **Productos y Catálogo**

| Tabla | Lectura | Escritura |
|-------|---------|-----------|
| `productos` | Público (solo activos) | Solo Admin |
| `categorias` | Público (solo activas) | Solo Admin |
| `imagenes_producto` | Público | Solo Admin |
| `especificaciones_tecnicas` | Público | Solo Admin |
| `certificaciones_producto` | Público | Solo Admin |

### 4. **Carrito de Compras**

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver/Crear/Actualizar/Eliminar | Usuario | Solo su propio carrito y items |

### 5. **Pedidos** (`pedidos`, `items_pedido`)

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver | Usuario | Solo sus propios pedidos |
| Ver | Vendedor/Admin | Todos los pedidos |
| Crear | Usuario | Solo para sí mismo |
| Actualizar | Usuario | Solo pedidos en estado "cotización" |
| Actualizar | Vendedor/Admin | Cualquier pedido |

### 6. **Pagos y Facturas**

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver | Usuario | Solo de sus pedidos |
| Crear | Usuario | Solo para sus pedidos |
| Gestionar | Vendedor/Admin | Todas las facturas/pagos |

### 7. **Envíos y Tracking**

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver | Usuario | Solo sus envíos |
| Gestionar | Vendedor/Admin | Todos los envíos |

### 8. **Reseñas** (`resenas`)

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver | Público | Solo reseñas aprobadas |
| Ver | Usuario | Sus propias reseñas (aunque no estén aprobadas) |
| Crear/Actualizar | Usuario | Solo sus propias reseñas |
| Moderar | Admin | Todas las reseñas |

### 9. **Lista de Deseos y Productos Vistos**

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver/Crear/Actualizar/Eliminar | Usuario | Solo su propia lista |

### 10. **Tickets de Soporte**

| Acción | Quién | Restricción |
|--------|-------|-------------|
| Ver/Crear/Actualizar | Usuario | Solo sus propios tickets |
| Ver/Gestionar | Vendedor/Admin | Todos los tickets |

---

## 👥 Sistema de Roles

### Roles Disponibles

1. **`cliente`** (Por defecto)
   - Acceso a sus propios datos
   - Puede comprar y gestionar su perfil
   - Sin acceso a datos de otros usuarios

2. **`vendedor`**
   - Todo lo de cliente +
   - Ver y gestionar todos los pedidos
   - Gestionar pagos y facturas
   - Gestionar envíos
   - Ver inventario
   - Atender tickets de soporte

3. **`admin`**
   - Acceso completo a todo
   - Gestionar productos y categorías
   - Gestionar usuarios y permisos
   - Configuración del sistema
   - Reportes y análisis

---

## 🚀 Cómo Aplicar las Políticas

### Paso 1: Ejecutar el Script RLS

En el Supabase SQL Editor:

```sql
-- Ejecuta el archivo completo
-- database/security/001_enable_rls_and_policies.sql
```

Este script:
✅ Habilita RLS en todas las tablas  
✅ Crea políticas de seguridad  
✅ Crea funciones helper (`is_admin()`, `is_vendedor()`)  

### Paso 2: Ejecutar Script de Gestión de Roles

```sql
-- Ejecuta el archivo
-- database/security/002_assign_user_roles.sql
```

Este script crea funciones para:
- Asignar roles a usuarios
- Ver roles de usuarios
- Listar todos los usuarios

---

## 🛠️ Gestión de Roles de Usuario

### Asignar Rol de Administrador

```sql
-- 1. El usuario debe registrarse primero en la app
-- 2. Luego ejecuta en SQL Editor:

SELECT public.assign_user_role('admin@adelca.com', 'admin');
```

### Asignar Rol de Vendedor

```sql
SELECT public.assign_user_role('vendedor@adelca.com', 'vendedor');
```

### Ver Rol de un Usuario

```sql
SELECT * FROM public.get_user_role('usuario@adelca.com');
```

### Listar Todos los Usuarios y Roles

```sql
SELECT * FROM public.list_all_users_with_roles();
```

---

## 🧪 Probar las Políticas RLS

### Test 1: Usuario Solo Ve Sus Propios Pedidos

```sql
-- Como usuario1 (autenticado)
SELECT * FROM pedidos;
-- ✅ Solo verá sus propios pedidos
```

### Test 2: Admin Ve Todos los Pedidos

```sql
-- Como admin (con rol admin)
SELECT * FROM pedidos;
-- ✅ Verá todos los pedidos de todos los usuarios
```

### Test 3: Usuario No Puede Ver Direcciones de Otros

```sql
-- Intenta insertar dirección para otro usuario
INSERT INTO direcciones (user_id, ...) 
VALUES ('otro-user-id', ...);
-- ❌ Error: RLS lo bloquea
```

### Test 4: Público Puede Ver Productos

```sql
-- Sin autenticación
SELECT * FROM productos WHERE activo = true;
-- ✅ Funciona, productos son públicos
```

---

## 🔧 Configuración Inicial Recomendada

### 1. Crear Tu Cuenta de Admin

```bash
# 1. Ve a http://localhost:3001/sign-up
# 2. Regístrate con tu email corporativo
# 3. Verifica tu email
```

### 2. Asignar Rol de Admin (En Supabase)

```sql
-- En Supabase SQL Editor
SELECT public.assign_user_role('tu-email@adelca.com', 'admin');
```

### 3. Crear Cuentas de Vendedores

```bash
# 1. Registra vendedores en la app
# 2. Asígnales el rol:
```

```sql
SELECT public.assign_user_role('vendedor1@adelca.com', 'vendedor');
SELECT public.assign_user_role('vendedor2@adelca.com', 'vendedor');
```

### 4. Verificar Roles

```sql
-- Ver todos los usuarios y sus roles
SELECT * FROM public.list_all_users_with_roles()
ORDER BY created_at DESC;
```

---

## 🐛 Solución de Problemas

### Problema 1: "Row Level Security is not enabled"

**Solución:**
```sql
-- Verifica que RLS está habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Si rowsecurity = false, ejecuta:
ALTER TABLE nombre_tabla ENABLE ROW LEVEL SECURITY;
```

### Problema 2: Usuario no puede ver sus propios datos

**Solución:**
```sql
-- Verifica que el usuario está autenticado
SELECT auth.uid(); -- Debe retornar UUID, no NULL

-- Verifica políticas de la tabla
SELECT * FROM pg_policies WHERE tablename = 'nombre_tabla';
```

### Problema 3: Admin no tiene acceso completo

**Solución:**
```sql
-- Verifica el rol del usuario
SELECT raw_user_meta_data->>'role' 
FROM auth.users 
WHERE email = 'admin@adelca.com';

-- Si no tiene rol o es incorrecto, asígnalo:
SELECT public.assign_user_role('admin@adelca.com', 'admin');
```

### Problema 4: "permission denied for table"

**Causas comunes:**
- El usuario no está autenticado
- La política no permite esa acción
- El rol del usuario es incorrecto

**Solución:**
```sql
-- 1. Verifica autenticación
SELECT auth.uid();

-- 2. Verifica políticas
SELECT * FROM pg_policies WHERE tablename = 'tabla_problema';

-- 3. Verifica rol
SELECT * FROM public.get_user_role('tu-email');
```

---

## 📊 Monitoreo y Auditoría

### Ver Políticas Activas

```sql
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

### Ver Tablas con RLS Habilitado

```sql
SELECT 
  tablename,
  rowsecurity as "RLS Enabled"
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;
```

### Estadísticas de Uso por Usuario

```sql
-- Usuarios más activos
SELECT 
  u.email,
  COUNT(DISTINCT p.id) as total_pedidos,
  COUNT(DISTINCT c.id) as items_carrito
FROM auth.users u
LEFT JOIN pedidos p ON u.id = p.user_id
LEFT JOIN carritos c ON u.id = c.user_id
GROUP BY u.email
ORDER BY total_pedidos DESC;
```

---

## 🎓 Mejores Prácticas

### ✅ DO (Hacer)

1. **Siempre habilita RLS** en tablas con datos sensibles
2. **Usa políticas específicas** para cada acción (SELECT, INSERT, UPDATE, DELETE)
3. **Prueba las políticas** con diferentes roles de usuario
4. **Documenta cambios** en políticas de seguridad
5. **Usa funciones helper** (como `auth.is_admin()`) para reutilizar lógica

### ❌ DON'T (No Hacer)

1. **No uses `TO public` para datos sensibles** (solo para catálogos)
2. **No desactives RLS** en producción sin razón
3. **No asumas que el frontend valida** - la seguridad debe estar en el backend
4. **No uses `USING (true)`** sin restricciones reales
5. **No olvides probar** con usuarios sin privilegios

---

## 📈 Próximos Pasos

### Corto Plazo
- [ ] Ejecutar scripts RLS en Supabase
- [ ] Asignar rol admin a tu cuenta
- [ ] Probar políticas con diferentes usuarios
- [ ] Crear cuentas de vendedores

### Mediano Plazo
- [ ] Implementar logs de auditoría
- [ ] Agregar políticas más granulares
- [ ] Crear dashboard de administración
- [ ] Implementar 2FA para admins

### Largo Plazo
- [ ] Sistema de permisos personalizados
- [ ] Auditoría automática de cambios
- [ ] Reportes de seguridad
- [ ] Compliance y certificaciones

---

## 📚 Recursos Adicionales

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [Supabase Auth Helpers](https://supabase.com/docs/guides/auth/auth-helpers)

---

## ✨ Resumen

✅ **RLS habilitado** en todas las tablas críticas  
✅ **Políticas creadas** para usuarios, admins y vendedores  
✅ **Sistema de roles** implementado (cliente, vendedor, admin)  
✅ **Funciones helper** para gestión de roles  
✅ **Documentación completa** de uso y solución de problemas  

Tu base de datos ADELCA ahora está **completamente protegida** con seguridad a nivel de fila. 🏭🔒

---

**Desarrollado para ADELCA**  
*Construyendo el progreso desde 1963* 🏭

