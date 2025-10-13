# 🔐 Documentación de Autenticación - ADELCA E-commerce

## ✨ Nuevas Funcionalidades

### Métodos de Autenticación Disponibles

1. **Tradicional (Email + Contraseña)** 🔒
2. **Magic Link (OTP por Email)** ✨ **NUEVO**
3. **Google Sign In** 🔵 **NUEVO**

## Páginas de Autenticación Creadas

### 1. **Sign In** (`/sign-in`) ⭐ ACTUALIZADO
Página de inicio de sesión con:
- ✅ **3 métodos de autenticación:**
  - Con contraseña (tradicional)
  - Magic Link (sin contraseña)
  - Google Sign In
- ✅ Switcher entre métodos
- ✅ Formulario adaptativo según método
- ✅ Validación en tiempo real
- ✅ Mensajes de error claros
- ✅ Opción "Recordarme" (modo contraseña)
- ✅ Link para recuperar contraseña
- ✅ Botón de Google con logo oficial
- ✅ Diseño con colores corporativos ADELCA (rojos)

### 2. **Sign Up** (`/sign-up`) ⭐ ACTUALIZADO
Página de registro con:
- ✅ **2 métodos de registro:**
  - Formulario tradicional completo
  - Google Sign Up (registro instantáneo)
- ✅ Campos: Nombre completo, Email, Teléfono, Contraseña
- ✅ Confirmación de contraseña
- ✅ Validación de coincidencia de contraseñas
- ✅ Aceptación de términos y condiciones
- ✅ Verificación por email automática
- ✅ Botón de Google para registro rápido
- ✅ Diseño profesional e industrial

### 3. **Callback Handler** (`/auth/callback`) ✨ NUEVO
- Maneja respuestas de OAuth (Google)
- Procesa Magic Links
- Intercambia códigos por sesiones
- Redirige al usuario autenticado

## 🚀 Cómo Usar

### Acceder a las páginas
```
http://localhost:3001/sign-in
http://localhost:3001/sign-up
```

### Flujos de Usuario

#### 1. **Registro con Email/Password (Tradicional)**
- Usuario completa el formulario
- Se crea cuenta en Supabase Auth
- Se envía email de verificación
- Usuario verifica su email
- Ya puede iniciar sesión

#### 2. **Registro con Google** ✨ NUEVO
- Usuario hace click en "Continuar con Google"
- Selecciona su cuenta de Google
- Autoriza la aplicación
- Cuenta creada automáticamente
- Ya está dentro (sesión activa)

#### 3. **Login con Contraseña (Tradicional)**
- Usuario ingresa email y contraseña
- Sistema valida credenciales
- Si es exitoso, redirige a la página principal
- Sesión queda activa

#### 4. **Login con Magic Link** ✨ NUEVO
- Usuario selecciona modo "Magic Link"
- Ingresa solo su email
- Recibe link por email
- Click en el link → Ya está dentro
- No requiere recordar contraseña

#### 5. **Login con Google** ✨ NUEVO
- Usuario hace click en "Continuar con Google"
- Selecciona cuenta
- Ya está dentro
- Más rápido y seguro

## 📦 Funcionalidades Implementadas

### Seguridad
- ✅ Autenticación con Supabase Auth
- ✅ Contraseñas hasheadas automáticamente
- ✅ Validación mínima de 6 caracteres
- ✅ Verificación de email obligatoria
- ✅ Protección CSRF incorporada

### UX/UI
- ✅ Loading states en botones
- ✅ Mensajes de error claros
- ✅ Mensajes de éxito
- ✅ Animaciones suaves
- ✅ Focus states en inputs
- ✅ Diseño responsive
- ✅ Colores corporativos ADELCA

### Datos Adicionales
El registro guarda metadata extra:
```typescript
{
  full_name: string,  // Nombre completo
  phone: string,      // Teléfono
}
```

## 🔧 Helpers de Autenticación

Se creó el archivo `src/lib/auth-helpers.ts` con funciones útiles:

```typescript
// Obtener usuario actual
const user = await getCurrentUser()

// Verificar si está autenticado
const isAuth = await checkAuth()

// Cerrar sesión
await signOut()

// Obtener perfil extendido
const profile = await getUserProfile(userId)
```

## 🛡️ Próximos Pasos

### 1. Proteger Rutas
Crear middleware para proteger páginas que requieren autenticación:

```typescript
// src/middleware.ts
export function middleware(request: NextRequest) {
  // Verificar autenticación y redirigir si es necesario
}
```

### 2. Crear Tabla Profiles
En Supabase, crear tabla `profiles` que extienda `auth.users`:

```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  tipo_cliente tipo_cliente NOT NULL DEFAULT 'particular',
  razon_social TEXT,
  ruc TEXT,
  telefono TEXT NOT NULL,
  credito_aprobado BOOLEAN DEFAULT FALSE,
  limite_credito DECIMAL(10,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para crear perfil automáticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, telefono)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'phone'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 3. Recuperación de Contraseña
Implementar flujo de "Olvidé mi contraseña":

```typescript
const { error } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: 'http://localhost:3000/reset-password',
})
```

### 4. Agregar Botón de Logout
En tu layout o navbar:

```typescript
import { signOut } from '@/lib/auth-helpers'

const handleLogout = async () => {
  await signOut()
  router.push('/sign-in')
}
```

## ⚙️ Configuración Requerida

### Para Magic Link (OTP)

**Ya está listo!** Solo necesitas:
1. Tener configuradas las variables de entorno de Supabase
2. Los emails se envían automáticamente

### Para Google OAuth 🔴 REQUIERE CONFIGURACIÓN

Para que Google Sign In funcione, debes configurar OAuth en Supabase:

📖 **Ver guía completa:** `OAUTH_AND_OTP_SETUP.md`

**Pasos rápidos:**
1. Crear proyecto en Google Cloud Console
2. Obtener Client ID y Client Secret
3. Configurar en Supabase → Authentication → Providers → Google
4. Agregar URLs de callback

**Tiempo estimado:** 10-15 minutos

## 🎨 Personalización

Los colores se pueden modificar en las constantes `colors` al inicio de cada archivo:

```typescript
const colors = {
  primary: '#c41e3a',    // Rojo ADELCA
  secondary: '#8b0000',   // Rojo oscuro
  accent: '#ff6b6b',      // Rojo claro
  gold: '#ffd700',        // Dorado
  // ...
}
```

## 📱 Responsive Design

Ambas páginas son completamente responsive:
- ✅ Mobile (< 640px)
- ✅ Tablet (640px - 1024px)
- ✅ Desktop (> 1024px)

## 🐛 Solución de Problemas

### "Invalid API Key"
Verifica que las variables de entorno estén correctas en `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
```

### "Email not confirmed"
El usuario debe verificar su email antes de poder iniciar sesión. Revisa la configuración de email templates en Supabase Dashboard.

### No redirige después de login
Verifica que Next.js esté importando correctamente `useRouter` de `next/navigation` (no de `next/router`).

## 📚 Referencias

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

**Desarrollado para ADELCA** 🏭
*Construyendo el progreso desde 1963*

