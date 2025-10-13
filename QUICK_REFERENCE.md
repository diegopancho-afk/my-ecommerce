# ⚡ Quick Reference - ADELCA E-commerce

## 📋 Cheat Sheet para Desarrollo Rápido

---

## 🌐 URLs Principales

### Desarrollo Local

```
Landing:          http://localhost:3001/
Home Autenticada: http://localhost:3001/home-authenticated
Sign In:          http://localhost:3001/sign-in
Sign Up:          http://localhost:3001/sign-up
Test DB:          http://localhost:3001/test-db
OAuth Callback:   http://localhost:3001/auth/callback
```

### Supabase Dashboard

```
Dashboard:        https://supabase.com/dashboard
SQL Editor:       https://supabase.com/dashboard/project/[id]/sql
Auth:             https://supabase.com/dashboard/project/[id]/auth
Database:         https://supabase.com/dashboard/project/[id]/database
```

### External Services

```
Google Cloud:     https://console.cloud.google.com/
```

---

## 💻 Comandos NPM

```bash
# Desarrollo
npm run dev              # Iniciar servidor (puerto 3000 o 3001)

# Build
npm run build            # Construir para producción
npm run start            # Iniciar producción

# Utilidades
npm run lint             # Ejecutar linter
npm run db:types         # Generar tipos desde Supabase
```

---

## 🗄️ Comandos SQL (Supabase)

### Gestión de Usuarios y Roles

```sql
-- Listar todos los usuarios
SELECT * FROM public.list_all_users_with_roles();

-- Ver rol de un usuario
SELECT * FROM public.get_user_role('email@usuario.com');

-- Asignar rol de admin
SELECT public.assign_user_role('email@usuario.com', 'admin');

-- Asignar rol de vendedor
SELECT public.assign_user_role('email@usuario.com', 'vendedor');
```

### Verificar Seguridad

```sql
-- Ver tablas con RLS habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Ver todas las políticas
SELECT tablename, policyname, permissive, cmd
FROM pg_policies
WHERE schemaname = 'public';

-- Verificar tu autenticación
SELECT auth.uid();

-- Verificar si eres admin
SELECT auth.is_admin();
```

### Consultas de Datos

```sql
-- Ver categorías activas
SELECT * FROM categorias WHERE activo = true;

-- Ver productos destacados
SELECT * FROM productos WHERE activo = true AND destacado = true;

-- Ver plantas
SELECT * FROM plantas_produccion WHERE activo = true;

-- Contar productos por categoría
SELECT c.nombre, COUNT(p.id) as total_productos
FROM categorias c
LEFT JOIN productos p ON c.id = p.categoria_id
GROUP BY c.nombre;
```

---

## 🎨 Paleta de Colores ADELCA

### Para Copy-Paste en CSS/Tailwind

```javascript
const colors = {
  primary: '#c41e3a',      // Rojo Principal
  secondary: '#8b0000',    // Rojo Oscuro
  accent: '#ff6b6b',       // Rojo Claro
  gold: '#ffd700',         // Dorado
  dark: '#1a1a1a',         // Negro
  light: '#f5f5f5',        // Gris Claro
  steel: '#6c757d',        // Gris Metálico
  lightRed: '#fff5f5',     // Fondo Rojo Claro
}
```

### Uso en Tailwind

```jsx
// Background
style={{ backgroundColor: colors.primary }}

// Text
style={{ color: colors.primary }}

// Border
style={{ borderColor: colors.primary }}

// Gradiente
style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` }}
```

---

## 🔑 Variables de Entorno

### Archivo: `.env.local`

```env
# Supabase (Requerido)
NEXT_PUBLIC_SUPABASE_URL=https://tkngeaixbtzokfxnhelr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_PROJECT_REF=tkngeaixbtzokfxnhelr

# Para MCP (Opcional)
SUPABASE_DB_PASSWORD=tu_password_aqui
SUPABASE_REGION=us-east-1
```

**⚠️ Reiniciar servidor después de cambiar `.env.local`**

---

## 📂 Estructura de Archivos

```
my-ecommerce/
├── src/
│   ├── app/
│   │   ├── page.tsx                      Landing
│   │   ├── layout.tsx                    Layout root
│   │   ├── globals.css                   Estilos globales
│   │   ├── home-authenticated/
│   │   │   └── page.tsx                  Home tipo Amazon ✨
│   │   ├── sign-in/
│   │   │   └── page.tsx                  Login (3 métodos) ✨
│   │   ├── sign-up/
│   │   │   └── page.tsx                  Registro (2 métodos) ✨
│   │   ├── auth/callback/
│   │   │   └── route.ts                  OAuth handler ✨
│   │   └── test-db/
│   │       └── page.tsx                  Testing
│   └── lib/
│       ├── supabase.ts                   Cliente Supabase
│       └── auth-helpers.ts               Helpers auth
├── database/
│   ├── migrations/
│   │   └── 001_create_adelca_schema.sql
│   ├── seeds/
│   │   └── 001_seed_initial_data.sql
│   └── security/
│       ├── 001_enable_rls_and_policies.sql
│       └── 002_assign_user_roles.sql
└── [docs]                                 20+ archivos
```

---

## 🛠️ Funciones Helper

### Auth Helpers (`src/lib/auth-helpers.ts`)

```typescript
import { 
  getCurrentUser,       // Obtener usuario actual
  checkAuth,            // Verificar si está auth
  signOut,              // Cerrar sesión
  getUserProfile        // Obtener perfil
} from '@/lib/auth-helpers'

// Uso
const user = await getCurrentUser()
const isAuth = await checkAuth()
await signOut()
const profile = await getUserProfile(userId)
```

### Supabase Client (`src/lib/supabase.ts`)

```typescript
import { supabase } from '@/lib/supabase'

// Auth
await supabase.auth.signUp(...)
await supabase.auth.signInWithPassword(...)
await supabase.auth.signInWithOtp(...)
await supabase.auth.signInWithOAuth(...)

// Database
const { data } = await supabase.from('productos').select('*')
```

---

## 📝 Scripts de Base de Datos

### Orden de Ejecución

```sql
-- 1. Crear esquema (una vez)
-- database/migrations/001_create_adelca_schema.sql

-- 2. Cargar datos iniciales (una vez)
-- database/seeds/001_seed_initial_data.sql

-- 3. Habilitar RLS (una vez)
-- database/security/001_enable_rls_and_policies.sql

-- 4. Crear funciones de roles (una vez)
-- database/security/002_assign_user_roles.sql

-- 5. Asignar tu rol de admin (una vez)
SELECT public.assign_user_role('tu-email@adelca.com', 'admin');
```

---

## 🎯 Métodos de Autenticación

### Sign In

| Método | Código | Ventaja |
|--------|--------|---------|
| **Password** | `signInWithPassword()` | Rápido, familiar |
| **Magic Link** | `signInWithOtp()` | Sin password |
| **Google** | `signInWithOAuth()` | 1 click |

### Sign Up

| Método | Código | Ventaja |
|--------|--------|---------|
| **Form** | `signUp()` | Control completo |
| **Google** | `signInWithOAuth()` | Instantáneo |

---

## 🔒 Roles de Usuario

| Rol | Comando | Permisos |
|-----|---------|----------|
| **cliente** | Automático | Solo sus datos |
| **vendedor** | `assign_user_role(email, 'vendedor')` | Ventas y soporte |
| **admin** | `assign_user_role(email, 'admin')` | Todo |

---

## 🐛 Debugging Rápido

### Next.js

```powershell
# Limpiar caché
Remove-Item -Path ".next" -Recurse -Force
npm run dev

# Ver logs
# Los errores aparecen en terminal y navegador
```

### Supabase

```sql
-- Ver logs de queries
SELECT * FROM pg_stat_activity;

-- Ver errores recientes
-- Supabase Dashboard → Logs
```

### Browser

```javascript
// Console (F12)
console.log('Debug info')

// Ver storage
localStorage
sessionStorage

// Ver cookies
document.cookie
```

---

## 📚 Documentación Rápida

| Necesito | Ver Archivo | Tiempo |
|----------|-------------|--------|
| Overview | `README.md` | 5 min |
| Resumen completo | `FINAL_IMPLEMENTATION_SUMMARY.md` | 10 min |
| Setup OAuth | `OAUTH_AND_OTP_SETUP.md` | 15 min |
| Setup RLS | `QUICK_START_SECURITY.md` | 5 min |
| Ver home | `AMAZON_STYLE_HOME.md` | 10 min |
| Testing | `HOW_TO_TEST_EVERYTHING.md` | 10 min |
| Visual guide | `VISUAL_GUIDE.md` | 5 min |
| Docs index | `DOCUMENTATION_INDEX.md` | 5 min |

---

## 🚀 Quick Start desde Cero

```bash
# 1. Clonar/abrir proyecto
cd my-ecommerce

# 2. Instalar dependencias
npm install

# 3. Configurar .env.local
# Copiar credenciales de Supabase

# 4. Ejecutar migraciones en Supabase
# Ver: database/README.md

# 5. Ejecutar seeds
# Ver: database/seeds/README.md

# 6. Habilitar RLS (opcional)
# Ver: QUICK_START_SECURITY.md

# 7. Iniciar servidor
npm run dev

# 8. Abrir navegador
http://localhost:3001

# 9. Registrarse
http://localhost:3001/sign-up

# 10. ¡Disfrutar!
http://localhost:3001/home-authenticated
```

**Tiempo total: ~30 minutos** ⚡

---

## 📞 Atajos de Teclado

### En Terminal

```
Ctrl+C          Detener servidor
Ctrl+L          Limpiar terminal
```

### En Navegador

```
F12             Abrir DevTools
Ctrl+Shift+R    Refresh sin caché
Ctrl+Shift+I    Inspeccionar elemento
Ctrl+Shift+M    Toggle device toolbar (responsive)
```

---

## 🎊 Resumen de Features

### Implementado ✅

- [x] Landing page
- [x] Sign In (3 métodos)
- [x] Sign Up (2 métodos)
- [x] Home tipo Amazon
- [x] Navbar con búsqueda
- [x] Categorías dinámicas
- [x] Productos destacados
- [x] Row Level Security
- [x] Sistema de roles
- [x] OAuth preparado
- [x] Magic Link funcional
- [x] Responsive design
- [x] Colores ADELCA

### Por Implementar 🔄

- [ ] Búsqueda funcional
- [ ] Carrito de compras
- [ ] Checkout y pagos
- [ ] Páginas de producto
- [ ] Páginas de categoría
- [ ] Dashboard admin
- [ ] Gestión de pedidos
- [ ] Tracking de envíos

---

## 💡 Tips Rápidos

### Performance

```typescript
// Lazy load images
import Image from 'next/image'

// Prefetch routes
<Link href="/productos" prefetch>

// Memoize components
import { memo } from 'react'
```

### SEO

```typescript
// En layout.tsx o page.tsx
export const metadata = {
  title: 'ADELCA - E-commerce de Acero',
  description: 'Líder en fabricación de acero...'
}
```

### Debugging

```typescript
// Console logs útiles
console.log('User:', user)
console.log('Products:', productos)
console.error('Error:', error)

// React DevTools
// Instalar extensión de Chrome
```

---

## 🎨 Componentes Reutilizables (Sugeridos)

```typescript
// Crear en src/components/

ProductCard.tsx          // Card de producto
CategoryCard.tsx         // Card de categoría
Navbar.tsx              // Navbar reutilizable
SearchBar.tsx           // Barra de búsqueda
CartButton.tsx          // Botón de carrito
Footer.tsx              // Footer reutilizable
LoadingSpinner.tsx      // Spinner de carga
ErrorMessage.tsx        // Mensaje de error
```

---

## 📦 Dependencias Instaladas

```json
{
  "next": "14.2.33",
  "@supabase/supabase-js": "^2.x",
  "react": "^18.x",
  "tailwindcss": "^3.x",
  "typescript": "^5.x"
}
```

---

## 🔐 Configuración de Seguridad

### OAuth URLs (Supabase)

```
Site URL:
http://localhost:3001

Redirect URLs:
http://localhost:3001/auth/callback
https://tu-dominio.com/auth/callback
```

### Google Cloud Console

```
Authorized JavaScript origins:
http://localhost:3001
https://tu-dominio.com

Authorized redirect URIs:
https://[project-ref].supabase.co/auth/v1/callback
```

---

## 📊 Datos de Prueba

### Usuarios de Prueba

```sql
-- Crear usuario admin (después de registrarse en app)
SELECT public.assign_user_role('admin@adelca.com', 'admin');

-- Crear vendedor
SELECT public.assign_user_role('vendedor@adelca.com', 'vendedor');
```

### Productos Iniciales

- ✅ Barras corrugadas (8mm, 10mm, 12mm, 16mm)
- ✅ Alambrón
- ✅ Malla electrosoldada
- ✅ 2 Plantas (Alóag, Milagro)
- ✅ 6 Categorías

---

## 🎯 Próximos Pasos

### Hoy (30 min)

1. [ ] Configurar Google OAuth (`OAUTH_AND_OTP_SETUP.md`)
2. [ ] Habilitar RLS (`QUICK_START_SECURITY.md`)
3. [ ] Probar todos los flujos (`HOW_TO_TEST_EVERYTHING.md`)

### Esta Semana (10 horas)

1. [ ] Implementar búsqueda de productos
2. [ ] Crear carrito funcional
3. [ ] Páginas de detalle de producto
4. [ ] Páginas de categoría

### Este Mes (40 horas)

1. [ ] Checkout completo
2. [ ] Integración de pagos
3. [ ] Dashboard de admin
4. [ ] Gestión de pedidos
5. [ ] Tracking de envíos

---

## 📱 Testing Checklist

```
□ Landing page carga
□ Registro funciona
□ Login con password funciona
□ Magic Link funciona
□ Google funciona (si configurado)
□ Home autenticada carga
□ Navbar muestra usuario
□ Categorías se cargan
□ Productos se muestran
□ Búsqueda acepta input
□ Carrito visible
□ Logout funciona
□ Redirige correctamente
□ Responsive en mobile
□ Sin errores en consola
```

---

## 🆘 Solución Rápida

| Error | Solución |
|-------|----------|
| "supabaseUrl is required" | Restart server con `.env.local` |
| "permission denied" | Habilitar RLS policies |
| "Invalid login" | Verificar email/password |
| "OAuth error" | Configurar Google Cloud |
| "Magic link expired" | Solicitar nuevo link |
| "Not found" | Verificar ruta URL |
| Productos no cargan | Verificar datos en Supabase |
| Estilos rotos | Verificar Tailwind config |

---

## 💾 Backup y Restore

### Exportar Datos

```sql
-- En Supabase SQL Editor
SELECT * FROM productos;
-- Export → CSV
```

### Importar Datos

```sql
-- Usar Supabase Dashboard → Table Editor
-- Import → CSV/Excel
```

---

## 📈 Monitoreo

### Métricas Importantes

```
- Usuarios registrados
- Tasa de conversión (registro → compra)
- Productos más vistos
- Búsquedas más comunes
- Abandono de carrito
- Tiempo en sitio
```

### Herramientas

- Supabase Dashboard → Analytics
- Google Analytics (agregar)
- Hotjar (opcional)

---

## 🎓 Recursos

### Docs Oficiales

- [Next.js](https://nextjs.org/docs)
- [Supabase](https://supabase.com/docs)
- [Tailwind](https://tailwindcss.com/docs)
- [TypeScript](https://www.typescriptlang.org/docs)

### Proyecto ADELCA

- [ADELCA Website](https://www.adelca.com/)
- Tu Supabase Dashboard
- Google Cloud Console (si OAuth)

---

## ✅ Estado del Proyecto

### Completado ✅

- ✅ Base de datos (45+ tablas)
- ✅ Autenticación (3 métodos)
- ✅ RLS y seguridad (60+ políticas)
- ✅ Home tipo Amazon
- ✅ Diseño responsive
- ✅ Colores ADELCA
- ✅ Documentación (20+ archivos)

### En Progreso 🔄

- 🔄 Búsqueda funcional
- 🔄 Carrito de compras
- 🔄 Checkout
- 🔄 Páginas de producto

---

**⚡ Mantén este archivo a mano para referencia rápida**

*Última actualización: 2024*
*Proyecto: ADELCA E-commerce*

