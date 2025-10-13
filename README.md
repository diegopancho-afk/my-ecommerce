# My E-commerce

A modern e-commerce application built with Next.js, Supabase, and Tailwind CSS.

## 🚀 Features

- **Next.js 14** with App Router and TypeScript
- **Supabase** for backend services (database, auth, storage)
- **Tailwind CSS** for styling
- **TypeScript** for type safety
- **ESLint** for code quality
- **🔍 Sistema de Auditoría Completo** - Registro automático de todos los movimientos
- **🔒 Row Level Security (RLS)** - Seguridad robusta por roles de usuario
- **📊 Dashboard de Auditoría** - Monitoreo en tiempo real de actividades
- **👥 Autenticación Avanzada** - Email/Password, Magic Link y Google OAuth
- **🛒 E-commerce Completo** - Catálogo, carrito, pedidos y pagos

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
   - Copy `.env.example` to `.env.local`
   - Update the Supabase credentials with your project details

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Get your project URL and anon key from the project settings
3. Update `.env.local` with your credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

## 🤖 Supabase MCP (Model Context Protocol)

Este proyecto incluye configuración para el servidor MCP de Supabase, que permite a Cursor interactuar directamente con tu base de datos.

### Configuración Rápida

Ejecuta el script de configuración automatizado:

```powershell
.\setup-supabase-mcp.ps1
```

El script te guiará a través de:
- Instalación de pipx (si no está instalado)
- Instalación del servidor MCP de Supabase
- Configuración de variables de entorno
- Obtención de la ruta del ejecutable para Cursor

### Configuración Manual

Si prefieres configurar manualmente, consulta la guía completa en [SUPABASE_MCP_SETUP.md](SUPABASE_MCP_SETUP.md).

### Beneficios del MCP

Con el MCP configurado, puedes:
- Consultar tu base de datos directamente desde el chat de Cursor
- Crear y modificar tablas con lenguaje natural
- Insertar datos de prueba fácilmente
- Gestionar usuarios y autenticación
- Y mucho más...

## 📁 Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── globals.css     # Global styles with Tailwind
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Home page
├── components/         # Reusable components
└── lib/
    └── supabase.ts     # Supabase client configuration
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🎨 Styling

This project uses Tailwind CSS for styling. The configuration is in `tailwind.config.js` and global styles are in `src/app/globals.css`.

## 🗄️ Database Schema

Este proyecto incluye un esquema completo de base de datos para el E-commerce de **ADELCA** (empresa siderúrgica ecuatoriana).

### Tablas Creadas (45+)

- **Usuarios**: profiles, direcciones
- **Productos**: categorías, productos, especificaciones técnicas, imágenes, documentos, certificaciones
- **Inventario**: plantas de producción, inventarios, oficinas comerciales, centros de acopio
- **Ventas**: carritos, pedidos, cotizaciones
- **Pagos**: pagos, facturas
- **Logística**: transportistas, envíos, tracking
- **Marketing**: promociones, banners, historial de precios
- **Servicio**: reseñas, tickets de soporte, preguntas
- **Análisis**: historial de navegación, productos vistos, lista de deseos
- **Sostenibilidad**: registros de reciclaje, métricas
- **Configuración**: sistema, impuestos, zonas de envío

### 🧪 Probar la Conexión

Para verificar que todo funciona correctamente:

1. **Inicia el servidor** (si no está corriendo):
   ```bash
   npm run dev
   ```

2. **Abre la página de prueba**: http://localhost:3000/test-db

3. **Deberías ver**:
   - ✅ Mensaje de conexión exitosa
   - 📊 6 Categorías principales
   - 🏗️ 6 Productos de acero
   - 🏭 2 Plantas de producción (Alóag y Milagro)

Para más detalles, consulta [TEST_DATABASE.md](TEST_DATABASE.md)

### 📝 Migraciones

Los scripts SQL están en:
- `database/migrations/001_create_adelca_schema.sql` - Estructura completa
- `database/seeds/001_seed_initial_data.sql` - Datos iniciales

## 🔐 Autenticación y Seguridad

### Sistema de Autenticación Implementado ⭐ ACTUALIZADO

✅ **Páginas de Auth**:
- `/sign-in` - Inicio de sesión (3 métodos)
- `/sign-up` - Registro de usuarios (2 métodos)
- `/auth/callback` - Handler OAuth y Magic Link
- Diseño con colores corporativos ADELCA (rojos)

✅ **Métodos de Autenticación**:
- 🔒 **Email + Contraseña** (tradicional)
- ✨ **Magic Link (OTP)** - Sin contraseña ✨ NUEVO
- 🔵 **Google Sign In** - Un click ✨ NUEVO

✅ **Características**:
- Autenticación con Supabase Auth
- Verificación de email automática
- OAuth con Google
- Sesión persistente
- Navbar inteligente (detecta si estás autenticado)
- Helper functions para gestión de auth
- Switcher entre métodos de login

📖 **Documentación**: 
- `AUTH_DOCUMENTATION.md` - Guía completa
- `OAUTH_AND_OTP_SETUP.md` - Configuración de OAuth y OTP ✨ NUEVO

### Row Level Security (RLS) ✨ NUEVO

✅ **Seguridad Implementada**:
- 60+ políticas de Row Level Security
- Sistema de roles (Cliente, Vendedor, Admin)
- Protección automática a nivel de base de datos
- Aislamiento de datos entre usuarios
- Control granular de permisos

🚀 **Quick Start**: Ver `QUICK_START_SECURITY.md` (5 minutos)
📖 **Documentación Completa**: Ver `RLS_SECURITY_DOCUMENTATION.md`

### Scripts de Seguridad

Ubicación: `database/security/`
- `001_enable_rls_and_policies.sql` - Habilitar RLS y políticas
- `002_assign_user_roles.sql` - Gestión de roles de usuario

### Roles de Usuario

| Rol | Permisos | Uso |
|-----|----------|-----|
| **Cliente** | Solo sus propios datos | Por defecto |
| **Vendedor** | Gestión de ventas y soporte | Personal de ventas |
| **Admin** | Acceso completo | Administradores |

## 🛒 Home Page Tipo Amazon ✨ NUEVO

### Experiencia de Usuario Mejorada

✅ **Home Page Autenticada** (`/home-authenticated`):
- Diseño estilo Amazon con colores ADELCA
- Navbar superior con búsqueda prominente
- Navbar de categorías dinámicas
- Banner hero con gradiente rojo
- Grid de categorías principales
- Productos destacados en carousel
- Secciones por categoría
- Footer completo
- 100% Responsive

📖 **Documentación**: Ver `AMAZON_STYLE_HOME.md` ✨ NUEVO

### Características del Home

| Feature | Estado | Descripción |
|---------|--------|-------------|
| **Navbar con Búsqueda** | ✅ Listo | Estilo Amazon con colores ADELCA |
| **Categorías Dinámicas** | ✅ Listo | Cargadas desde Supabase |
| **Productos Destacados** | ✅ Listo | Grid responsive |
| **Banner Hero** | ✅ Listo | Gradiente rojo corporativo |
| **Carrito con Badge** | ✅ Preparado | Contador de items |
| **Footer Completo** | ✅ Listo | 4 columnas organizadas |

## 🔍 Sistema de Auditoría

### Características Implementadas

✅ **Sistema Completo de Auditoría**:
- 6 tablas especializadas para diferentes tipos de movimientos
- Registro automático de todas las actividades del sistema
- Trazabilidad completa de cambios y acciones
- Seguridad robusta con Row Level Security (RLS)

✅ **Tipos de Movimientos Registrados**:
- **Inventario**: Entradas, salidas, ajustes, transferencias
- **Usuarios**: Login, logout, cambios de perfil, gestión de direcciones
- **Financieros**: Pagos, reembolsos, comisiones, descuentos
- **Navegación**: Páginas visitadas, productos vistos, búsquedas
- **Pedidos**: Cambios de estado, modificaciones, asignaciones

✅ **Dashboard de Auditoría** (`/audit`):
- Vista general con estadísticas en tiempo real
- Gestión de movimientos de inventario
- Seguimiento de actividad de usuarios
- Filtros avanzados y búsqueda
- Control de acceso por roles (Admin/Vendedor)

✅ **Automatización Completa**:
- Helpers para registro automático desde frontend
- Funciones SQL para integración con base de datos
- Tracking automático de navegación web
- Manejo de errores y excepciones

📖 **Documentación**: Ver `AUDIT_SYSTEM_DOCUMENTATION.md` ✨ NUEVO

## 👤 Gestión de Usuarios

### Características Implementadas

✅ **Perfil de Usuario** (`/profile`):
- Edición de información personal
- Gestión de tipo de cliente (Particular, Empresa, Constructor, Distribuidor)
- Actualización de datos de contacto
- Visualización de límites de crédito
- Integración con sistema de auditoría

✅ **Gestión de Direcciones** (`/profile/addresses`):
- Agregar/eliminar direcciones
- Direcciones de facturación y entrega
- Establecer dirección por defecto
- Validación de datos por provincia ecuatoriana
- Tracking automático de cambios

## 🛍️ Catálogo de Productos

### Características Implementadas

✅ **Listado de Productos** (`/products`):
- Catálogo completo con filtros avanzados
- Búsqueda por nombre, código o descripción
- Filtros por categoría, precio, disponibilidad
- Ordenamiento por nombre, precio, fecha
- Paginación optimizada
- Integración con sistema de auditoría

✅ **Detalle de Producto** (`/products/[id]`):
- Vista completa del producto
- Especificaciones técnicas detalladas
- Control de stock por planta
- Galería de imágenes
- Productos relacionados
- Funcionalidad de agregar al carrito
- Tracking automático de visualizaciones

📖 **Documentación**: Ver `PRODUCT_CATALOG_DOCUMENTATION.md` ✨ NUEVO

## 📚 Next Steps

- ✅ ~~Set up your Supabase database schema~~ (Completado)
- ✅ ~~Implement authentication~~ (Completado)
- ✅ ~~Add Row Level Security (RLS)~~ (Completado)
- ✅ ~~Create home page tipo Amazon~~ (Completado)
- ✅ ~~Implement comprehensive audit system~~ (Completado)
- ✅ ~~Create user profile management~~ (Completado) ✨ NUEVO
- ✅ ~~Implement product catalog~~ (Completado) ✨ NUEVO
- 🔄 Generate TypeScript types from Supabase
- 🛒 Add shopping cart functionality
- 💳 Implement checkout process
- 💰 Add payment integration
- 🏷️ Implement category pages

Happy coding! 🎉



