# 🧪 Cómo Probar Todo - ADELCA E-commerce

## ✅ Guía Completa de Testing

Esta guía te muestra cómo probar todas las funcionalidades implementadas en orden lógico.

---

## 🚀 Pre-requisitos

### Antes de Empezar

- [ ] Servidor Next.js corriendo en `http://localhost:3001`
- [ ] Base de datos creada en Supabase
- [ ] Datos de prueba cargados (plantas, categorías, productos)
- [ ] Variables de entorno configuradas (`.env.local`)

### Verificar Servidor

```powershell
# Ver si el servidor está corriendo
# Deberías ver algo como:
# ▲ Next.js 14.2.33
# - Local: http://localhost:3001

# Si no está corriendo:
npm run dev
```

---

## 🧪 Test 1: Landing Page (No Autenticado)

### Pasos

1. **Abre tu navegador:**
   ```
   http://localhost:3001/
   ```

2. **Deberías ver:**
   - ✅ Navbar roja con logo ADELCA
   - ✅ Botones "Iniciar Sesión" y "Registrarse"
   - ✅ Hero section "Bienvenido a ADELCA"
   - ✅ 3 cards (2 Plantas, 13 Oficinas, ISO)
   - ✅ Links a catálogo y registro
   - ✅ Footer con categorías

3. **Probar navegación:**
   - Click en diferentes links
   - Verificar que redirigen correctamente
   - Hover sobre botones (deben animarse)

**✅ Landing Page funcionando**

---

## 🧪 Test 2: Registro con Formulario

### Pasos

1. **Click en "📝 Registrarse"** en el landing

2. **Completa el formulario:**
   - Nombre: Tu nombre
   - Email: tu-email@test.com
   - Teléfono: 0987654321
   - Contraseña: password123
   - Confirmar contraseña: password123
   - ☑ Acepto términos

3. **Click "🚀 Crear Cuenta"**

4. **Deberías ver:**
   - ✅ Mensaje: "¡Registro exitoso! Verifica tu email"
   - ✅ Spinner de loading
   - ✅ Redirección a `/sign-in` después de 3 segundos

5. **Revisa tu email:**
   - Busca email de Supabase
   - Click en "Confirm your mail"

**✅ Registro tradicional funcionando**

---

## 🧪 Test 3: Login con Contraseña

### Pasos

1. **Ve a:**
   ```
   http://localhost:3001/sign-in
   ```

2. **Asegúrate que esté en modo "🔒 Con Contraseña"**

3. **Ingresa credenciales:**
   - Email: tu-email@test.com
   - Contraseña: password123

4. **Click "🔓 Iniciar Sesión"**

5. **Deberías ver:**
   - ✅ Mensaje: "¡Inicio de sesión exitoso!"
   - ✅ Spinner de loading
   - ✅ Redirección automática a `/home-authenticated`

**✅ Login con contraseña funcionando**

---

## 🧪 Test 4: Home Tipo Amazon (Autenticado) ⭐

### Pasos

Una vez autenticado (Test 3), deberías estar en:
```
http://localhost:3001/home-authenticated
```

### Verificar Elementos

#### Navbar Superior
- [ ] ✅ Logo ADELCA (izquierda)
- [ ] ✅ Barra de búsqueda (centro)
- [ ] ✅ Tu email visible (derecha)
- [ ] ✅ Link "Cuenta y Listas"
- [ ] ✅ Link "Pedidos"
- [ ] ✅ Carrito con badge (0)
- [ ] ✅ Botón "Salir"

#### Navbar de Categorías
- [ ] ✅ "☰ Todas las Categorías"
- [ ] ✅ Links a categorías dinámicas
- [ ] ✅ Link "🔥 Ofertas" (dorado)
- [ ] ✅ Scroll horizontal en mobile

#### Banner Hero
- [ ] ✅ Gradiente rojo ADELCA
- [ ] ✅ Título "Acero de Alta Calidad"
- [ ] ✅ Subtítulo con fecha "desde 1963"
- [ ] ✅ Botón dorado "Ver Catálogo"

#### Grid de Categorías
- [ ] ✅ 4 categorías visibles
- [ ] ✅ Iconos en cada card
- [ ] ✅ Hover effect (shadow)
- [ ] ✅ Click redirige (preparado)

#### Productos Destacados
- [ ] ✅ Sección con título
- [ ] ✅ Grid de 6 productos
- [ ] ✅ Cada producto muestra:
  - [ ] Imagen placeholder
  - [ ] Nombre del producto
  - [ ] Código SKU
  - [ ] Precio en rojo
  - [ ] Unidad de medida
- [ ] ✅ Link "Ver todos" al final

#### Secciones por Categoría
- [ ] ✅ Múltiples secciones (3+)
- [ ] ✅ Título de categoría
- [ ] ✅ "Ver más →" en cada una
- [ ] ✅ 5 productos por sección

#### Banner B2B
- [ ] ✅ Fondo gradiente rojo
- [ ] ✅ Texto para empresas
- [ ] ✅ Botón "Solicitar Información"

#### Footer
- [ ] ✅ 4 columnas organizadas
- [ ] ✅ Links funcionales
- [ ] ✅ Copyright y mensaje
- [ ] ✅ Fondo negro

**✅ Home tipo Amazon funcionando**

---

## 🧪 Test 5: Magic Link (OTP) ✨

### Pasos

1. **Cierra sesión:**
   - Click en "Salir" en navbar

2. **Ve a `/sign-in`**

3. **Cambia a modo Magic Link:**
   - Click en botón "✨ Magic Link"

4. **Ingresa tu email:**
   - Email: tu-email@test.com
   - Click "✨ Enviar Magic Link"

5. **Deberías ver:**
   - ✅ Mensaje: "Link mágico enviado! Revisa tu email"

6. **Revisa tu email:**
   - Busca email de Supabase "Magic Link"
   - Click en "Log In"

7. **Deberías ser redirigido:**
   - ✅ Automáticamente a `/home-authenticated`
   - ✅ Sesión activa
   - ✅ Email visible en navbar

**✅ Magic Link funcionando**

---

## 🧪 Test 6: Google Sign In ✨

### Pre-requisito

⚠️ **Requiere configuración previa:**
- Ver: `OAUTH_AND_OTP_SETUP.md`
- Tiempo: 10-15 minutos

### Pasos

1. **Ve a `/sign-in`**

2. **Click en "🔵 Continuar con Google"**

3. **Ventana popup de Google:**
   - Selecciona tu cuenta de Google
   - Click "Permitir"

4. **Deberías ser redirigido:**
   - ✅ Automáticamente a `/home-authenticated`
   - ✅ Sesión activa
   - ✅ Email de Google visible

**✅ Google Sign In funcionando**

---

## 🧪 Test 7: Búsqueda

### Pasos

1. **En home autenticada:**
   - Click en barra de búsqueda

2. **Escribe algo:**
   - "barra" o "perfil"

3. **Click en botón dorado 🔍 o Enter**

4. **Consola del navegador (F12):**
   - ✅ Deberías ver: `Buscar: barra`

**✅ Búsqueda preparada (implementar en futuro)**

---

## 🧪 Test 8: Navegación

### Probar Links

- [ ] Click en logo ADELCA → Vuelve a home
- [ ] Click en "Cuenta y Listas" → (preparado)
- [ ] Click en "Pedidos" → (preparado)
- [ ] Click en "Carrito" → (preparado)
- [ ] Click en categoría → (preparado)
- [ ] Click en producto → (preparado)
- [ ] Click en "Ver más" → (preparado)

**✅ Navegación estructurada**

---

## 🧪 Test 9: Logout

### Pasos

1. **Estando autenticado, click "Salir"**

2. **Deberías:**
   - ✅ Ser redirigido a `/sign-in`
   - ✅ Ver mensaje de login
   - ✅ No poder acceder a `/home-authenticated`

3. **Intenta acceder directamente:**
   ```
   http://localhost:3001/home-authenticated
   ```

4. **Deberías:**
   - ✅ Ser redirigido a `/sign-in`

**✅ Logout y protección de rutas funcionando**

---

## 🧪 Test 10: Responsive Design

### Desktop (> 1024px)

- [ ] ✅ Navbar completa visible
- [ ] ✅ Búsqueda centrada y amplia
- [ ] ✅ "Cuenta y Listas" visible
- [ ] ✅ Grid de productos: 6 columnas
- [ ] ✅ Footer: 4 columnas

### Tablet (768px - 1024px)

- [ ] ✅ Navbar simplificada
- [ ] ✅ Búsqueda más pequeña
- [ ] ✅ Grid de productos: 4 columnas
- [ ] ✅ Footer: 2-4 columnas

### Mobile (< 768px)

- [ ] ✅ Logo solo icono
- [ ] ✅ Búsqueda full width
- [ ] ✅ "Cuenta" oculto
- [ ] ✅ Grid de productos: 2 columnas
- [ ] ✅ Categorías scroll horizontal
- [ ] ✅ Footer: 1 columna

**Probar redimensionando ventana o con DevTools (F12 → Toggle Device Toolbar)**

**✅ Responsive funcionando**

---

## 🧪 Test 11: Catálogo de Prueba

### Pasos

1. **Ve a:**
   ```
   http://localhost:3001/test-db
   ```

2. **Deberías ver:**
   - ✅ Header rojo "Sistema E-commerce ADELCA"
   - ✅ 3 cards de estadísticas
   - ✅ Sección de categorías (grid)
   - ✅ Tabla de productos
   - ✅ Sección de plantas

3. **Verificar datos:**
   - ✅ 6 categorías cargadas
   - ✅ 6 productos cargados
   - ✅ 2 plantas (Alóag, Milagro)

**✅ Conexión a Supabase funcionando**

---

## 📊 Checklist Completo

### Autenticación (4/4)

- [ ] ✅ Registro con formulario
- [ ] ✅ Login con contraseña
- [ ] ✅ Magic Link (OTP)
- [ ] ✅ Google Sign In (si configurado)

### UI/UX (8/8)

- [ ] ✅ Landing page
- [ ] ✅ Home tipo Amazon
- [ ] ✅ Navbar con búsqueda
- [ ] ✅ Categorías dinámicas
- [ ] ✅ Productos destacados
- [ ] ✅ Responsive design
- [ ] ✅ Colores ADELCA
- [ ] ✅ Animaciones y hover

### Seguridad (3/3)

- [ ] ✅ Protección de rutas
- [ ] ✅ Logout funcional
- [ ] ✅ Redirecciones automáticas

### Data (3/3)

- [ ] ✅ Categorías cargadas
- [ ] ✅ Productos cargados
- [ ] ✅ Plantas cargadas

---

## 🎯 Flujo Completo Recomendado

```
1. Abre http://localhost:3001/
   → Landing page ✅

2. Click "Registrarse"
   → Form de registro ✅

3. Completa formulario
   → Email de verificación ✅

4. Verifica email
   → Cuenta activada ✅

5. Vuelve a /sign-in
   → Login page ✅

6. Prueba Magic Link
   → Email recibido ✅
   → Click en link ✅
   → Redirigido a /home-authenticated ✅

7. Explora Home
   → Navbar completa ✅
   → Búsqueda visible ✅
   → Categorías cargadas ✅
   → Productos mostrados ✅

8. Prueba búsqueda
   → Escribe "barra" ✅
   → Enter ✅
   → Ver console log ✅

9. Click "Salir"
   → Redirigido a /sign-in ✅

10. Prueba Google (si configurado)
    → Click en Google ✅
    → Selecciona cuenta ✅
    → Redirigido a /home-authenticated ✅
```

**Tiempo total: ~10 minutos** ⏱️

---

## 🐛 Problemas Comunes

### Problema 1: "supabaseUrl is required"

**Solución:**
```powershell
# Detener servidor (Ctrl+C)
# Verificar .env.local existe y tiene:
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...

# Reiniciar servidor
npm run dev
```

### Problema 2: No se cargan productos

**Solución:**
```sql
-- En Supabase SQL Editor, verifica datos:
SELECT COUNT(*) FROM productos WHERE activo = true;
SELECT COUNT(*) FROM categorias WHERE activo = true;

-- Si es 0, ejecuta:
-- database/seeds/001_seed_initial_data.sql
```

### Problema 3: Redirige a /sign-in automáticamente

**Causa:** No estás autenticado

**Solución:**
- Inicia sesión primero
- Verifica que la sesión persista
- Revisa consola del navegador (F12) para errores

### Problema 4: Google Sign In no funciona

**Causa:** OAuth no configurado

**Solución:**
- Ver: `OAUTH_AND_OTP_SETUP.md`
- Configurar Google OAuth en Supabase (15 min)

### Problema 5: Magic Link no llega

**Solución:**
- Revisa carpeta de spam
- Espera 1-2 minutos
- Verifica que el email esté registrado
- Prueba con otro proveedor de email

---

## 📸 Screenshots Esperados

### 1. Landing Page
```
[Logo ADELCA]              [🔓 Iniciar]  [📝 Registrar]
─────────────────────────────────────────────────────────
         BIENVENIDO A ADELCA
    🏭 Construyendo el progreso desde 1963

    [2 Plantas] [13 Oficinas] [Calidad ISO]

    [Ver Catálogo] [Crear Cuenta]
```

### 2. Sign In
```
            🔒 BIENVENIDO A ADELCA
         Inicia sesión en tu cuenta

┌─────────────────────────────────────┐
│ [🔒 Con Contraseña] [✨ Magic Link] │ ← Switcher
├─────────────────────────────────────┤
│ 📧 Email: [________________]        │
│ 🔒 Contraseña: [___________]        │
│                                      │
│    [🔓 Iniciar Sesión]              │
│                                      │
│    ─── O continúa con ───           │
│                                      │
│    [🔵 Continuar con Google]        │
└─────────────────────────────────────┘
```

### 3. Home Autenticada (Amazon Style)
```
[🏭] [🔍 Buscar...        ]  [Cuenta] [Pedidos] [🛒(0)]  ← Rojo
─────────────────────────────────────────────────────────────
[☰ Todas] [Barras] [Perfiles] [Mallas] [🔥 Ofertas]       ← Rojo Oscuro
─────────────────────────────────────────────────────────────

  ┌─────────────────────────────────────┐
  │  ACERO DE ALTA CALIDAD              │ ← Banner Hero
  │  [Ver Catálogo Completo]            │   (Gradiente)
  └─────────────────────────────────────┘

  [Cat1] [Cat2] [Cat3] [Cat4]            ← Grid 4x

  PRODUCTOS DESTACADOS          Ver más →
  [Prod] [Prod] [Prod] [Prod] [Prod] [Prod]
  $150   $120   $200   $95    $175   $140

  BARRAS                        Ver más →
  [Prod] [Prod] [Prod] [Prod] [Prod]

  PERFILES                      Ver más →
  [Prod] [Prod] [Prod] [Prod] [Prod]

  ┌─────────────────────────────────────┐
  │  ¿ERES CONSTRUCTOR O EMPRESA?       │
  │  [Solicitar Información]            │
  └─────────────────────────────────────┘

  [Conócenos] [Gana] [Pagos] [Ayuda]    ← Footer
```

---

## ✅ Verificación Final

### Si todo funciona, deberías poder:

- [x] ✅ Ver landing page cuando no estás autenticado
- [x] ✅ Registrarte con formulario
- [x] ✅ Registrarte con Google (si configurado)
- [x] ✅ Iniciar sesión con contraseña
- [x] ✅ Iniciar sesión con Magic Link
- [x] ✅ Iniciar sesión con Google (si configurado)
- [x] ✅ Ver home tipo Amazon autenticado
- [x] ✅ Ver navbar con búsqueda
- [x] ✅ Ver categorías dinámicas
- [x] ✅ Ver productos destacados
- [x] ✅ Ver secciones por categoría
- [x] ✅ Cerrar sesión correctamente
- [x] ✅ Ser redirigido apropiadamente
- [x] ✅ Ver diseño responsive en mobile

---

## 🎓 Testing Avanzado

### Con DevTools (F12)

#### 1. Network Tab
- Ver requests a Supabase
- Verificar respuestas correctas
- Monitorear tiempos de carga

#### 2. Console Tab
- No debería haber errores rojos
- Warnings son OK
- Ver logs de búsqueda

#### 3. Application Tab
- localStorage → Ver sesión de Supabase
- Cookies → Ver auth tokens

#### 4. Lighthouse
- Performance score
- Accessibility score
- Best practices

---

## 📊 Métricas Esperadas

### Performance

- **First Contentful Paint:** < 1.5s
- **Largest Contentful Paint:** < 2.5s
- **Time to Interactive:** < 3.0s

### Accessibility

- **Color Contrast:** WCAG AA ✅
- **Keyboard Navigation:** Funcional ✅
- **Screen Reader:** Compatible ✅

---

## 🎉 Si Todo Funciona...

### ¡Felicidades! Tu aplicación ADELCA está funcionando perfectamente:

✅ **Landing** profesional  
✅ **Autenticación** moderna (3 métodos)  
✅ **Home tipo Amazon** con colores ADELCA  
✅ **Navegación** intuitiva  
✅ **Responsive** en todos los dispositivos  
✅ **Datos** cargados desde Supabase  
✅ **Seguridad** implementada  

---

## 📞 Siguiente Paso

### Configuraciones Opcionales

1. **Google OAuth** (15 min)
   - Ver: `OAUTH_AND_OTP_SETUP.md`
   - Mejora tasa de conversión

2. **Row Level Security** (5 min)
   - Ver: `QUICK_START_SECURITY.md`
   - Seguridad empresarial

3. **Personalizar Emails** (10 min)
   - Supabase → Auth → Email Templates
   - Brand personalizado

---

## 🆘 ¿Algo no funciona?

### Checklist de Debugging

1. [ ] Servidor Next.js corriendo?
2. [ ] `.env.local` existe y tiene credenciales?
3. [ ] Base de datos tiene datos?
4. [ ] Supabase proyecto activo?
5. [ ] Variables de entorno cargadas? (reiniciar servidor)
6. [ ] Consola del navegador sin errores?

### Documentación de Ayuda

| Problema | Ver Archivo |
|----------|-------------|
| Auth no funciona | `AUTH_DOCUMENTATION.md` |
| OAuth problemas | `OAUTH_AND_OTP_SETUP.md` |
| DB sin datos | `TEST_DATABASE.md` |
| UI rota | `AMAZON_STYLE_HOME.md` |
| RLS bloqueando | `RLS_SECURITY_DOCUMENTATION.md` |

---

**🧪 ¡Happy Testing!**

*Si todos los tests pasan, tienes un e-commerce de clase mundial* 🎉🏭

