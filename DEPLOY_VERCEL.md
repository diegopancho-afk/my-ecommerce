# 🚀 Deploy a Vercel - E-commerce ADELCA

## 📋 Configuración del Proyecto

Este proyecto ya está configurado para deploy en Vercel con las siguientes optimizaciones:

### ✅ Archivos de Configuración

- **`vercel.json`** - Configuración específica para Vercel
- **`next.config.js`** - Optimizado para producción
- **`package.json`** - Scripts de build configurados

## 🔧 Variables de Entorno Requeridas

Configura las siguientes variables en Vercel Dashboard:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_PROJECT_REF=tu-proyecto-ref
```

## 🌐 Pasos para Deploy

### 1. Preparar el Repositorio
```bash
# Asegurar que todo esté commitado
git add .
git commit -m "Configurar para deploy en Vercel"
git push origin main
```

### 2. Conectar con Vercel

#### Opción A: Desde Vercel Dashboard
1. Ir a [vercel.com](https://vercel.com)
2. Hacer click en "New Project"
3. Importar tu repositorio de GitHub
4. Vercel detectará automáticamente Next.js

#### Opción B: Con Vercel CLI
```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Configurar variables de entorno
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_PROJECT_REF
```

### 3. Configurar Variables de Entorno

En Vercel Dashboard → Project Settings → Environment Variables:

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de tu proyecto Supabase | `https://xyz.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima de Supabase | `eyJhbGciOiJIUzI1NiIs...` |
| `SUPABASE_PROJECT_REF` | Referencia del proyecto | `xyz-abc-def` |

### 4. Configurar Supabase para Producción

#### URLs Permitidas
En Supabase Dashboard → Authentication → URL Configuration:
```
https://tu-dominio.vercel.app
https://tu-dominio.vercel.app/auth/callback
```

#### Configuración de CORS
Asegurar que tu dominio esté permitido en las configuraciones de CORS.

## 🎯 Configuraciones Optimizadas

### Next.js Config
- ✅ Compresión habilitada
- ✅ Headers de seguridad configurados
- ✅ Imágenes optimizadas
- ✅ Configuración para Vercel

### Vercel Config
- ✅ Framework: Next.js
- ✅ Build Command: `npm run build`
- ✅ Output Directory: `.next`
- ✅ Runtime: Node.js 18.x

## 🧪 Verificaciones Post-Deploy

### URLs a Probar
- ✅ `https://tu-dominio.vercel.app/` - Página principal
- ✅ `https://tu-dominio.vercel.app/sign-in` - Autenticación
- ✅ `https://tu-dominio.vercel.app/products` - Catálogo
- ✅ `https://tu-dominio.vercel.app/orders` - Historial de órdenes

### Funcionalidades a Verificar
- ✅ Autenticación (Sign-in/Sign-up)
- ✅ Conexión con Supabase
- ✅ Carga de productos
- ✅ Carrito de compras
- ✅ Checkout y órdenes
- ✅ Imágenes de productos
- ✅ Navegación entre páginas

## 🚨 Solución de Problemas

### Error de Build
```bash
# Verificar logs en Vercel Dashboard
# Revisar variables de entorno
# Asegurar que todas las dependencias estén en package.json
```

### Variables de Entorno
```bash
# Verificar que las variables estén configuradas
# Asegurar que las URLs sean correctas
# Revisar que las claves sean válidas
```

### Imágenes no Cargas
```bash
# Verificar next.config.js
# Asegurar que los hostnames estén en remotePatterns
# Revisar que las URLs sean accesibles
```

## 📊 Beneficios del Deploy

- ✅ **Deploy automático** desde GitHub
- ✅ **SSL automático** y HTTPS
- ✅ **CDN global** para mejor performance
- ✅ **Preview deployments** para cada PR
- ✅ **Analytics** integrados
- ✅ **Escalabilidad automática**

## 🔄 Deploy Automático

Una vez configurado, cada push a la rama `main` activará automáticamente un nuevo deploy.

### Preview Deployments
Los Pull Requests generarán automáticamente URLs de preview para testing.

## 📱 Dominio Personalizado

Para configurar un dominio personalizado:
1. Ir a Vercel Dashboard → Domains
2. Agregar tu dominio
3. Configurar DNS según las instrucciones

## 🎉 ¡Listo para Deploy!

Tu proyecto está completamente configurado para deploy en Vercel. Solo necesitas:
1. Subir el código a GitHub
2. Conectar con Vercel
3. Configurar las variables de entorno
4. ¡Deploy automático!
