# API de Autenticación

La API de autenticación de ADELCA E-commerce utiliza Supabase Auth para proporcionar un sistema de autenticación seguro y robusto.

## 🔐 Endpoints de Autenticación

### Registro de Usuario

```http
POST /auth/v1/signup
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "contraseña_segura",
  "options": {
    "data": {
      "full_name": "Nombre Completo",
      "phone": "+593999999999"
    }
  }
}
```

**Respuesta exitosa:**
```json
{
  "user": {
    "id": "uuid",
    "email": "usuario@ejemplo.com",
    "user_metadata": {
      "full_name": "Nombre Completo",
      "phone": "+593999999999"
    }
  },
  "session": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

### Inicio de Sesión

```http
POST /auth/v1/token?grant_type=password
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "contraseña_segura"
}
```

**Respuesta exitosa:**
```json
{
  "user": {
    "id": "uuid",
    "email": "usuario@ejemplo.com"
  },
  "session": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

### Cierre de Sesión

```http
POST /auth/v1/logout
Authorization: Bearer {access_token}
```

**Respuesta exitosa:**
```json
{
  "message": "Successfully signed out"
}
```

## 🔑 Autenticación con Magic Link (OTP)

### Enviar Código OTP

```http
POST /auth/v1/otp
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "options": {
    "email_redirect_to": "https://adelca-ecommerce.vercel.app/auth/callback"
  }
}
```

### Verificar Código OTP

```http
POST /auth/v1/verify
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "token": "123456",
  "type": "email"
}
```

## 🌐 Autenticación Social

### Google OAuth

```http
GET /auth/v1/authorize?provider=google
```

**Parámetros:**
- `provider`: `google`
- `redirect_to`: URL de redirección después de la autenticación

## 📱 SDK de Cliente

### JavaScript/TypeScript

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://your-project.supabase.co',
  'your-anon-key'
)

// Registro
const { data, error } = await supabase.auth.signUp({
  email: 'usuario@ejemplo.com',
  password: 'contraseña_segura',
  options: {
    data: {
      full_name: 'Nombre Completo',
      phone: '+593999999999'
    }
  }
})

// Inicio de sesión
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'usuario@ejemplo.com',
  password: 'contraseña_segura'
})

// Cierre de sesión
const { error } = await supabase.auth.signOut()

// OTP
const { data, error } = await supabase.auth.signInWithOtp({
  email: 'usuario@ejemplo.com',
  options: {
    email_redirect_to: 'https://adelca-ecommerce.vercel.app/auth/callback'
  }
})

// Google OAuth
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: 'https://adelca-ecommerce.vercel.app/auth/callback'
  }
})
```

## 🔒 Tokens JWT

### Estructura del Token

```json
{
  "aud": "authenticated",
  "exp": 1234567890,
  "iat": 1234567890,
  "iss": "https://your-project.supabase.co/auth/v1",
  "sub": "user-uuid",
  "email": "usuario@ejemplo.com",
  "phone": "",
  "app_metadata": {
    "provider": "email",
    "providers": ["email"]
  },
  "user_metadata": {
    "full_name": "Nombre Completo",
    "phone": "+593999999999"
  },
  "role": "authenticated"
}
```

### Refresh Token

```typescript
// Refrescar token
const { data, error } = await supabase.auth.refreshSession({
  refresh_token: 'refresh_token_here'
})
```

## 🛡️ Seguridad

### Row Level Security (RLS)

Todas las tablas tienen RLS habilitado con políticas específicas:

```sql
-- Ejemplo: Política para perfiles
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
```

### Validación de Tokens

```typescript
// Verificar token en middleware
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })
  
  const {
    data: { session },
  } = await supabase.auth.getSession()
  
  if (!session) {
    return NextResponse.redirect(new URL('/sign-in', req.url))
  }
  
  return res
}
```

## 📊 Roles de Usuario

### Tipos de Usuario

```typescript
enum UserRole {
  CLIENT = 'client',
  VENDEDOR = 'vendedor',
  ADMIN = 'admin'
}

enum ClientType {
  INDIVIDUAL = 'individual',
  EMPRESA = 'empresa'
}
```

### Verificación de Roles

```typescript
// Verificar rol de usuario
const { data: profile } = await supabase
  .from('profiles')
  .select('tipo_cliente, rol')
  .eq('id', user.id)
  .single()

if (profile.rol === 'admin') {
  // Acceso de administrador
}
```

## 🔍 Manejo de Errores

### Códigos de Error Comunes

| Código | Descripción | Solución |
|--------|-------------|----------|
| `invalid_credentials` | Credenciales incorrectas | Verificar email y contraseña |
| `email_not_confirmed` | Email no confirmado | Verificar email |
| `user_not_found` | Usuario no encontrado | Registrar usuario |
| `weak_password` | Contraseña débil | Usar contraseña más fuerte |
| `email_address_invalid` | Email inválido | Verificar formato de email |

### Ejemplo de Manejo de Errores

```typescript
try {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'usuario@ejemplo.com',
    password: 'contraseña'
  })
  
  if (error) {
    switch (error.message) {
      case 'Invalid login credentials':
        throw new Error('Credenciales incorrectas')
      case 'Email not confirmed':
        throw new Error('Por favor confirma tu email')
      default:
        throw new Error('Error de autenticación')
    }
  }
  
  // Usuario autenticado exitosamente
  console.log('Usuario:', data.user)
  
} catch (error) {
  console.error('Error:', error.message)
}
```

## 📝 Ejemplos de Uso

### React Hook Personalizado

```typescript
import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Obtener sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Escuchar cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return {
    user,
    loading,
    signOut
  }
}
```

### Middleware de Protección de Rutas

```typescript
// middleware.ts
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Proteger rutas de administración
  if (req.nextUrl.pathname.startsWith('/admin')) {
    if (!session) {
      return NextResponse.redirect(new URL('/sign-in', req.url))
    }

    // Verificar rol de administrador
    const { data: profile } = await supabase
      .from('profiles')
      .select('rol')
      .eq('id', session.user.id)
      .single()

    if (profile?.rol !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }
  }

  return res
}

export const config = {
  matcher: ['/admin/:path*', '/profile/:path*']
}
```

## 🧪 Testing

### Tests de Autenticación

```typescript
import { render, screen, fireEvent } from '@testing-library/react'
import { supabase } from '../lib/supabase'
import SignInForm from '../components/SignInForm'

// Mock de Supabase
jest.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      signInWithOtp: jest.fn(),
      signInWithOAuth: jest.fn(),
    },
  },
}))

describe('SignInForm', () => {
  it('should handle successful login', async () => {
    const mockSignIn = supabase.auth.signInWithPassword as jest.Mock
    mockSignIn.mockResolvedValueOnce({
      data: { user: { id: '1', email: 'test@test.com' } },
      error: null,
    })

    render(<SignInForm />)
    
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@test.com' }
    })
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(mockSignIn).toHaveBeenCalledWith({
      email: 'test@test.com',
      password: 'password123',
    })
  })
})
```

## 📞 Soporte

Para problemas con la API de autenticación:

- **Email**: soporte@adelca.com
- **Documentación**: [Supabase Auth](https://supabase.com/docs/guides/auth)
- **GitHub Issues**: [Reportar problema](https://github.com/adelca/ecommerce/issues)

---

<div className="text--center margin-top--lg">
  <a className="button button--primary" href="/docs/api/products">
    Siguiente: API de Productos →
  </a>
</div>
