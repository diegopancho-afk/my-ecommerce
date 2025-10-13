# 🔐 Configuración de OAuth y OTP - ADELCA E-commerce

## ✨ Nuevas Funcionalidades de Autenticación

Se han agregado dos métodos modernos de autenticación a tu aplicación ADELCA:

1. **Magic Link (OTP por Email)** - Inicio de sesión sin contraseña ✨
2. **Google Sign In** - Autenticación con cuenta de Google 🔵

---

## 🎯 Funcionalidades Implementadas

### ✅ Sign In (Inicio de Sesión)

**3 métodos disponibles:**

1. **Con Contraseña** (tradicional)
   - Email + contraseña
   - Opción "Recordarme"
   - Link para recuperar contraseña

2. **Magic Link** (OTP sin contraseña)
   - Solo requiere email
   - Recibe un link mágico por email
   - Click en el link y estás dentro
   - Más seguro (sin contraseñas que recordar)

3. **Google Sign In**
   - Autenticación con cuenta de Google
   - Un solo click
   - No requiere registro previo

### ✅ Sign Up (Registro)

**2 métodos disponibles:**

1. **Registro Traditional**
   - Nombre, email, teléfono, contraseña
   - Verificación por email

2. **Google Sign Up**
   - Registro instantáneo con Google
   - Datos obtenidos automáticamente
   - Sin contraseñas

---

## 🚀 Configuración en Supabase

### Paso 1: Configurar Google OAuth

#### 1.1 Crear Proyecto en Google Cloud Console

1. **Accede a Google Cloud Console:**
   ```
   https://console.cloud.google.com/
   ```

2. **Crear nuevo proyecto:**
   - Click en "Select a project" → "New Project"
   - Nombre: "ADELCA E-commerce"
   - Click "Create"

3. **Habilitar Google+ API:**
   - En el menú, ve a "APIs & Services" → "Library"
   - Busca "Google+ API"
   - Click "Enable"

#### 1.2 Configurar Pantalla de Consentimiento

1. **Ve a "APIs & Services" → "OAuth consent screen"**

2. **Selecciona tipo de usuario:**
   - **External** (para usuarios fuera de tu organización)
   - Click "Create"

3. **Completa información de la app:**
   - **App name:** ADELCA E-commerce
   - **User support email:** tu-email@adelca.com
   - **Developer contact:** tu-email@adelca.com
   - Click "Save and Continue"

4. **Scopes (dejar por defecto):**
   - Click "Save and Continue"

5. **Test users (opcional):**
   - Agrega emails de prueba si quieres
   - Click "Save and Continue"

#### 1.3 Crear Credenciales OAuth

1. **Ve a "APIs & Services" → "Credentials"**

2. **Click "Create Credentials" → "OAuth client ID"**

3. **Configurar:**
   - **Application type:** Web application
   - **Name:** ADELCA Web Client
   
4. **Authorized JavaScript origins:**
   ```
   http://localhost:3001
   https://tu-dominio.com
   ```

5. **Authorized redirect URIs:**
   ```
   https://[tu-project-ref].supabase.co/auth/v1/callback
   ```
   
   **Importante:** Reemplaza `[tu-project-ref]` con el ID de tu proyecto Supabase
   - Lo encuentras en: Supabase Dashboard → Settings → General → Reference ID
   - Ejemplo: `https://tkngeaixbtzokfxnhelr.supabase.co/auth/v1/callback`

6. **Click "Create"**

7. **Copiar credenciales:**
   - **Client ID:** Lo necesitarás para Supabase
   - **Client Secret:** Lo necesitarás para Supabase

#### 1.4 Configurar en Supabase

1. **Abre Supabase Dashboard:**
   ```
   https://supabase.com/dashboard
   ```

2. **Ve a tu proyecto → Authentication → Providers**

3. **Busca "Google" y click para expandir**

4. **Habilitar Google:**
   - Toggle "Enable Sign in with Google" → ON

5. **Pegar credenciales:**
   - **Client ID:** Pega el Client ID de Google
   - **Client Secret:** Pega el Client Secret de Google

6. **Click "Save"**

7. **Copiar la Callback URL:**
   - Aparecerá algo como: `https://[project-ref].supabase.co/auth/v1/callback`
   - Esta es la URL que usaste en Google Cloud Console

### Paso 2: Configurar Magic Link (OTP por Email)

#### 2.1 Verificar Configuración de Email

1. **En Supabase Dashboard → Authentication → Email Templates**

2. **Asegúrate que "Magic Link" esté configurado:**
   - Subject: Por defecto está bien
   - Body: Puedes personalizar el mensaje

3. **Ejemplo de personalización:**
   ```html
   <h2>Bienvenido a ADELCA</h2>
   <p>Haz click en el siguiente link para iniciar sesión:</p>
   <p><a href="{{ .ConfirmationURL }}">Iniciar Sesión</a></p>
   <p>Este link expira en 1 hora.</p>
   ```

#### 2.2 Configurar URLs de Redirección

1. **En Supabase Dashboard → Authentication → URL Configuration**

2. **Site URL:**
   ```
   http://localhost:3001
   ```
   (O tu dominio en producción: `https://tu-dominio.com`)

3. **Redirect URLs:**
   ```
   http://localhost:3001/auth/callback
   https://tu-dominio.com/auth/callback
   ```

4. **Click "Save"**

---

## 🧪 Probar las Funcionalidades

### Test 1: Magic Link (OTP)

1. **Abre la app:**
   ```
   http://localhost:3001/sign-in
   ```

2. **Cambiar a modo "Magic Link":**
   - Click en el botón "✨ Magic Link"

3. **Ingresar email:**
   - Escribe tu email
   - Click "✨ Enviar Magic Link"

4. **Revisar email:**
   - Abre tu bandeja de entrada
   - Busca email de Supabase
   - Click en el link mágico

5. **Verificar:**
   - Deberías ser redirigido a la app
   - ✅ Sesión iniciada automáticamente

### Test 2: Google Sign In

1. **Abre la app:**
   ```
   http://localhost:3001/sign-in
   ```

2. **Click en "Continuar con Google"**

3. **Seleccionar cuenta de Google:**
   - Elige tu cuenta
   - Autoriza la aplicación

4. **Verificar:**
   - Deberías ser redirigido a la app
   - ✅ Sesión iniciada automáticamente
   - Email y nombre obtenidos de Google

### Test 3: Google Sign Up

1. **Abre la app:**
   ```
   http://localhost:3001/sign-up
   ```

2. **Click en "Continuar con Google"**

3. **Primera vez:**
   - Selecciona cuenta
   - Autoriza aplicación
   - Cuenta creada automáticamente

4. **Verificar:**
   - ✅ Usuario creado en Supabase
   - ✅ Email y nombre desde Google
   - ✅ Sesión iniciada

---

## 📂 Archivos Modificados

### Nuevos Archivos

```
src/app/auth/callback/route.ts
```
- Handler para callbacks de OAuth y Magic Link
- Intercambia el código por sesión
- Redirige al usuario autenticado

### Archivos Actualizados

```
src/app/sign-in/page.tsx
```
- ✅ Switcher entre Password y Magic Link
- ✅ Formulario adaptativo
- ✅ Botón de Google Sign In
- ✅ Info contextual para cada método

```
src/app/sign-up/page.tsx
```
- ✅ Botón de Google Sign Up
- ✅ Registro instantáneo con Google

---

## 🎨 UI/UX Implementado

### Sign In Page

**Features:**
- Switcher elegante entre métodos (Password / Magic Link)
- Formulario dinámico según método seleccionado
- Info contextual para Magic Link
- Divider con texto "O continúa con"
- Botón de Google con logo oficial
- Estados de loading apropiados
- Mensajes de éxito/error claros

### Sign Up Page

**Features:**
- Formulario tradicional completo
- Divider con texto "O regístrate con"
- Botón de Google para registro rápido
- Diseño consistente con Sign In

---

## 🔧 Solución de Problemas

### Problema 1: "Invalid OAuth client"

**Causa:** Google OAuth no configurado correctamente

**Solución:**
1. Verifica que el Client ID y Secret estén correctos en Supabase
2. Confirma que la Callback URL coincida exactamente
3. Revisa que Google+ API esté habilitada

### Problema 2: "Email link is invalid or has expired"

**Causa:** Magic Link expiró (1 hora de validez)

**Solución:**
1. Solicita un nuevo Magic Link
2. Usa el link inmediatamente después de recibirlo
3. Verifica que tu email no tenga filtros que retrasen la entrega

### Problema 3: "Redirect URL mismatch"

**Causa:** URL de callback no está en la whitelist

**Solución:**
1. En Supabase → Authentication → URL Configuration
2. Agrega tu URL exacta a "Redirect URLs"
3. Incluye tanto localhost como dominio de producción

### Problema 4: Google Sign In no funciona en localhost

**Causa:** Algunos navegadores bloquean OAuth en localhost

**Solución:**
1. Usa Chrome o Firefox (más compatibles)
2. Asegúrate de usar `http://localhost:3001` (no 127.0.0.1)
3. Agrega `http://localhost:3001` a "Authorized JavaScript origins" en Google Cloud

### Problema 5: "User already registered"

**Causa:** Email ya existe con otro método de auth

**Solución:**
- Si te registraste con email/password, usa ese método para login
- O usa "Olvidé mi contraseña" para resetear
- Los métodos de auth están vinculados por email

---

## 📊 Comparación de Métodos

| Método | Seguridad | UX | Velocidad | Recomendado Para |
|--------|-----------|----|-----------|--------------------|
| **Password** | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Usuarios que prefieren tradicional |
| **Magic Link** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | Usuarios que olvidan contraseñas |
| **Google** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Mejor experiencia general |

### Recomendaciones

✅ **Usar Google:** Cuando sea posible (mejor UX)  
✅ **Usar Magic Link:** Para recuperar cuentas o login rápido  
✅ **Usar Password:** Para usuarios corporativos o con preferencias tradicionales  

---

## 🎓 Mejores Prácticas

### ✅ DO (Hacer)

1. **Ofrece múltiples opciones** - Usuarios diferentes prefieren métodos diferentes
2. **Configura emails atractivos** - Personaliza templates de Magic Link
3. **Usa HTTPS en producción** - OAuth requiere conexiones seguras
4. **Mantén actualizadas las URLs** - Actualiza callbacks cuando cambies de dominio
5. **Prueba cada método** - Verifica que todos funcionen antes de producción

### ❌ DON'T (No hacer)

1. **No confíes solo en un método** - Siempre ten fallback
2. **No ignores emails de Supabase** - Pueden contener advertencias importantes
3. **No uses HTTP en producción** - Google OAuth requiere HTTPS
4. **No compartas Client Secret** - Mantenlo privado
5. **No olvides configurar pantalla de consentimiento** - Requerido por Google

---

## 📈 Estadísticas de Implementación

### Código Agregado

- **Sign In:** +120 líneas
- **Sign Up:** +50 líneas
- **Callback Handler:** +20 líneas
- **Total:** ~190 líneas nuevas

### Funcionalidades

✅ **3 métodos** de inicio de sesión  
✅ **2 métodos** de registro  
✅ **1 callback** handler universal  
✅ **UI/UX** completamente implementado  
✅ **Colores ADELCA** mantenidos  
✅ **Loading states** en todos los botones  
✅ **Error handling** robusto  

---

## 🚀 Próximos Pasos Sugeridos

### Corto Plazo
- [ ] Configurar Google OAuth en Supabase
- [ ] Probar Magic Link
- [ ] Probar Google Sign In
- [ ] Personalizar email templates

### Mediano Plazo
- [ ] Agregar más providers (Facebook, GitHub)
- [ ] Implementar 2FA (Two-Factor Authentication)
- [ ] Analytics de métodos más usados
- [ ] Recordar método preferido del usuario

### Largo Plazo
- [ ] Biometric authentication (huella, Face ID)
- [ ] Passwordless completo (solo OTP)
- [ ] Single Sign-On (SSO) empresarial
- [ ] Auth con certificados

---

## 📚 Recursos Adicionales

### Documentación Oficial
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Supabase OAuth Guide](https://supabase.com/docs/guides/auth/social-login)
- [Supabase Magic Links](https://supabase.com/docs/guides/auth/auth-email)
- [Google OAuth Docs](https://developers.google.com/identity/protocols/oauth2)

### Tutoriales
- [Google Cloud Console Setup](https://console.cloud.google.com/)
- [Supabase Dashboard](https://supabase.com/dashboard)

---

## ✅ Checklist de Configuración

### Google OAuth
- [ ] Proyecto creado en Google Cloud Console
- [ ] Google+ API habilitada
- [ ] Pantalla de consentimiento configurada
- [ ] OAuth Client ID creado
- [ ] Authorized origins agregadas
- [ ] Redirect URIs configuradas
- [ ] Credenciales agregadas a Supabase
- [ ] Provider habilitado en Supabase
- [ ] Probado en desarrollo
- [ ] Probado en producción

### Magic Link (OTP)
- [ ] Email templates revisados
- [ ] Site URL configurada en Supabase
- [ ] Redirect URLs agregadas
- [ ] Template personalizado (opcional)
- [ ] Probado envío de email
- [ ] Probado click en link
- [ ] Verificado redirección

### Callback Handler
- [ ] Archivo route.ts creado
- [ ] Variables de entorno configuradas
- [ ] Probado con Google
- [ ] Probado con Magic Link
- [ ] Error handling verificado

---

## 🎉 ¡Listo para Usar!

Tu aplicación ADELCA ahora tiene autenticación moderna y flexible:

✨ **Magic Link** - Sin contraseñas  
🔵 **Google** - Un click para entrar  
🔒 **Password** - Tradicional y confiable  

**¡Tus usuarios tendrán la mejor experiencia de login!** 🚀

---

**Desarrollado para ADELCA**  
*Construyendo el progreso desde 1963* 🏭

