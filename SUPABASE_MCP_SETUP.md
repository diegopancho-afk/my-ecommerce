# Configuración de Supabase MCP (Model Context Protocol)

Este documento explica cómo configurar el servidor MCP de Supabase para usar con Cursor.

## Requisitos Previos

- Python 3.10 o superior
- pipx o uv instalado
- Cuenta de Supabase con un proyecto creado

## Paso 1: Instalar el Servidor MCP de Supabase

### Opción A: Usando pipx (Recomendado)

```powershell
# Instalar pipx si no lo tienes
python -m pip install --user pipx
python -m pipx ensurepath

# Instalar el servidor MCP de Supabase
pipx install supabase-mcp-server
```

### Opción B: Usando uv

```powershell
# Instalar uv
pip install uv

# Instalar el servidor MCP
uv pip install supabase-mcp-server
```

## Paso 2: Configurar las Variables de Entorno

### Obtener las Credenciales de Supabase

1. Ve a tu proyecto en [supabase.com](https://app.supabase.com)
2. En el panel de tu proyecto, ve a **Settings** → **API**
3. Anota los siguientes datos:
   - **Project URL**: `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon/Public Key**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Para el MCP, necesitas también:
   - **Project Reference ID** (en Settings → General)
   - **Database Password** (la que configuraste al crear el proyecto)
   - **Region** (ejemplo: `us-east-1`)

### Crear el Archivo de Configuración MCP

En Windows, ejecuta:

```powershell
# Crear el directorio de configuración
mkdir -Force "$env:APPDATA\supabase-mcp"

# Crear el archivo .env
notepad "$env:APPDATA\supabase-mcp\.env"
```

Añade el siguiente contenido al archivo `.env`:

```env
# Variables requeridas
SUPABASE_PROJECT_REF=tu-proyecto-ref-id
SUPABASE_DB_PASSWORD=tu-contraseña-de-base-de-datos
SUPABASE_REGION=us-east-1

# Variables opcionales (recomendadas para funcionalidad completa)
SUPABASE_ACCESS_TOKEN=tu-token-de-acceso-personal
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
```

**Nota:** 
- `SUPABASE_ACCESS_TOKEN`: Se puede generar en **Settings** → **Access Tokens**
- `SUPABASE_SERVICE_ROLE_KEY`: Se encuentra en **Settings** → **API** → **service_role key** (¡Úsala con precaución!)

## Paso 3: Configurar Cursor para Usar el MCP

### Encontrar la Ruta del Ejecutable

```powershell
where.exe supabase-mcp-server
```

Esto te dará la ruta completa, algo como:
```
C:\Users\TuUsuario\.local\bin\supabase-mcp-server.exe
```

### Configurar en Cursor

1. Abre **Cursor**
2. Ve a **Settings** (Ctrl + ,)
3. Busca **MCP Servers** o navega a **Features** → **MCP Servers**
4. Haz clic en **Add MCP Server**
5. Añade la siguiente configuración:

```json
{
  "supabase": {
    "command": "C:\\Users\\TuUsuario\\.local\\bin\\supabase-mcp-server.exe"
  }
}
```

O si prefieres usar pipx directamente:

```json
{
  "supabase": {
    "command": "pipx",
    "args": ["run", "supabase-mcp-server"]
  }
}
```

## Paso 4: Verificar la Instalación

### Verificar el Servidor

Abre PowerShell y ejecuta:

```powershell
supabase-mcp-server
```

Si está correctamente instalado, debería iniciar sin errores.

### Verificar en Cursor

1. Reinicia Cursor después de añadir la configuración
2. Deberías ver un punto verde junto al servidor "supabase"
3. El número de herramientas disponibles debería aparecer (típicamente 10-15 herramientas)

## Herramientas Disponibles

Una vez configurado, el servidor MCP de Supabase proporciona acceso a:

- **Gestión de tablas**: Crear, listar y consultar tablas
- **Gestión de datos**: Insertar, actualizar y eliminar registros
- **Gestión de esquemas**: Ver y modificar esquemas de base de datos
- **Gestión de usuarios**: Administrar usuarios de Auth
- **Gestión de Storage**: Trabajar con archivos y buckets
- Y más...

## Configuración de Next.js

Las variables de entorno para tu aplicación Next.js ya están en `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

**Importante:** Reemplaza los valores de ejemplo con tus credenciales reales.

## Seguridad

⚠️ **Advertencias importantes:**

1. **NO uses el MCP en producción**: Conéctalo solo a entornos de desarrollo/staging
2. **NO compartas tus credenciales**: Nunca subas archivos `.env` al control de versiones
3. **Usa permisos restrictivos**: Limita los permisos de las claves de API
4. **Considera usar modo de solo lectura** si solo necesitas consultar datos
5. **Revisa los logs**: Monitorea qué acciones realiza el MCP

## Solución de Problemas

### El servidor no se inicia

- Verifica que Python esté en el PATH
- Asegúrate de que pipx/uv esté instalado correctamente
- Verifica que las variables de entorno estén configuradas

### Cursor no detecta el servidor

- Verifica la ruta del ejecutable
- Reinicia Cursor completamente
- Revisa los logs de Cursor (Help → Toggle Developer Tools → Console)

### Errores de conexión

- Verifica que las credenciales en el archivo `.env` sean correctas
- Asegúrate de que tu proyecto de Supabase esté activo
- Verifica que la región sea correcta

## Recursos Adicionales

- [Documentación oficial de Supabase MCP](https://supabase.com/docs/guides/getting-started/mcp)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Guía de instalación en GitHub](https://github.com/LucasBurriel/supabase-mcp-installation-guide)

## Próximos Pasos

Una vez configurado el MCP, podrás:

1. Pedir a Cursor que consulte tu base de datos
2. Crear y modificar tablas directamente desde el chat
3. Insertar datos de prueba
4. Gestionar usuarios y autenticación
5. Y mucho más...

¡Disfruta de la integración de Supabase con Cursor! 🚀

