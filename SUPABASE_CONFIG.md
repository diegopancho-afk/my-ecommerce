# Configuración de Supabase - Proyecto Actualizado

## 🆔 Información del Proyecto

**Nuevo Project ID**: `tkngeaixbtzokfxnhelr`

## 📍 Ubicación del Archivo de Configuración del MCP

El archivo de configuración del MCP de Supabase se encuentra en:

```
C:\Users\TU_USUARIO\AppData\Roaming\supabase-mcp\.env
```

## 🔧 Configuración Requerida

Tu archivo `.env` del MCP debe contener:

```env
# ID del proyecto (ACTUALIZADO)
SUPABASE_PROJECT_REF=tkngeaixbtzokfxnhelr

# Contraseña de la base de datos
SUPABASE_DB_PASSWORD=tu-contraseña-aquí

# Región del proyecto (verifica en tu dashboard)
SUPABASE_REGION=us-east-1

# Token de acceso personal (opcional pero recomendado)
SUPABASE_ACCESS_TOKEN=tu-token-aquí

# Service role key (opcional)
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key-aquí
```

## 🔍 Cómo Verificar tu Región

1. Ve a https://app.supabase.com/project/tkngeaixbtzokfxnhelr
2. Navega a **Settings** → **General**
3. Busca el campo **Region**
4. Anota la región (ej: `us-east-1`, `us-west-2`, `eu-west-1`)

## 🔑 Cómo Obtener las Credenciales

### Database Password
- La que estableciste al crear el proyecto
- Si la olvidaste, puedes resetearla en Settings → Database

### Access Token
1. Ve a https://app.supabase.com/account/tokens
2. Clic en **Generate new token**
3. Dale un nombre descriptivo (ej: "MCP Cursor")
4. Copia el token generado

### Service Role Key
1. Ve a https://app.supabase.com/project/tkngeaixbtzokfxnhelr/settings/api
2. En la sección **Project API keys**
3. Busca **service_role** (⚠️ Esta es una clave secreta, guárdala de forma segura)
4. Copia la clave

## 🔄 Después de Actualizar

1. **Guarda** el archivo `.env`
2. **Reinicia Cursor completamente**
3. **Verifica** que el punto del servidor MCP esté verde
4. **Prueba** ejecutando una consulta simple

## ✅ Verificar la Conexión

Una vez que hayas actualizado y reiniciado Cursor, puedo verificar la conexión ejecutando:

```sql
SELECT current_database();
```

## 📋 Variables de Entorno para Next.js

No olvides actualizar también tu `.env.local` del proyecto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tkngeaixbtzokfxnhelr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aquí

# Para los scripts de generación de types
SUPABASE_PROJECT_REF=tkngeaixbtzokfxnhelr
```

## 🚀 Siguiente Paso

Una vez que hayas actualizado la configuración y reiniciado Cursor, avísame y procederé a:

1. ✅ Crear todos los tipos ENUM
2. ✅ Crear las 45+ tablas del esquema
3. ✅ Configurar índices y triggers
4. ✅ Habilitar Row Level Security
5. ✅ Poblar datos iniciales
6. ✅ Generar types de TypeScript

---

**Proyecto**: E-commerce ADELCA  
**Última actualización**: $(Get-Date -Format "yyyy-MM-dd HH:mm")


