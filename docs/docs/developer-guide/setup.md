# Configuración del Entorno de Desarrollo

Esta guía te ayudará a configurar el entorno de desarrollo para contribuir al proyecto ADELCA E-commerce.

## 📋 Requisitos Previos

### Software Necesario

- **Node.js** 18.0+ ([Descargar](https://nodejs.org/))
- **npm** 8.0+ (incluido con Node.js)
- **Git** ([Descargar](https://git-scm.com/))
- **VS Code** (recomendado) ([Descargar](https://code.visualstudio.com/))

### Extensiones Recomendadas para VS Code

```json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-eslint",
    "supabase.supabase-vscode"
  ]
}
```

## 🚀 Configuración Inicial

### 1. Clonar el Repositorio

```bash
git clone https://github.com/adelca/ecommerce.git
cd ecommerce
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Configurar Variables de Entorno

Copia el archivo de ejemplo y configura tus variables:

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus credenciales:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_PROJECT_REF=your_project_ref

# Optional: For local development
SUPABASE_DB_PASSWORD=your_db_password
```

:::warning Importante
Nunca commits las variables de entorno reales al repositorio. El archivo `.env.local` está en `.gitignore`.
:::

## 🗄️ Configuración de Base de Datos

### Opción 1: Supabase Cloud (Recomendado)

1. **Crea una cuenta** en [Supabase](https://supabase.com)
2. **Crea un nuevo proyecto**
3. **Copia las credenciales** desde el dashboard
4. **Ejecuta las migraciones** (ver sección de migraciones)

### Opción 2: Supabase Local

Para desarrollo local con Supabase:

```bash
# Instalar Supabase CLI
npm install -g supabase

# Inicializar Supabase localmente
supabase init

# Iniciar servicios locales
supabase start

# Aplicar migraciones
supabase db reset
```

## 📊 Migraciones de Base de Datos

### Ejecutar Migraciones

```bash
# Conectar a la base de datos
supabase db push

# O usar SQL directamente
psql -h your-host -U postgres -d postgres -f database/migrations/001_create_adelca_schema.sql
```

### Estructura de Migraciones

```
database/
├── migrations/
│   ├── 001_create_adelca_schema.sql
│   ├── 002_seed_initial_data.sql
│   └── 003_additional_products.sql
├── security/
│   ├── 001_enable_rls_and_policies.sql
│   └── 002_assign_user_roles.sql
└── audit/
    ├── 001_create_audit_system.sql
    └── 002_audit_rls_policies.sql
```

## 🧪 Configuración de Testing

### Instalar Dependencias de Testing

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom @testing-library/user-event jest-environment-jsdom @types/jest
```

### Ejecutar Tests

```bash
# Todos los tests
npm test

# Modo watch
npm run test:watch

# Con coverage
npm run test:coverage

# Tests específicos
npm test -- --testPathPattern=components
```

### Estructura de Tests

```
src/__tests__/
├── components/          # Tests de componentes
├── pages/              # Tests de páginas
├── contexts/           # Tests de contextos
├── utils/              # Tests de utilidades
└── integration/        # Tests de integración
```

## 🔧 Scripts Disponibles

### Desarrollo

```bash
# Servidor de desarrollo
npm run dev

# Build para producción
npm run build

# Iniciar servidor de producción
npm run start

# Linting
npm run lint
```

### Base de Datos

```bash
# Generar tipos TypeScript
npm run db:types

# Generar tipos desde Supabase local
npm run db:types:local
```

### Testing

```bash
# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch

# Coverage report
npm run test:coverage

# Tests para CI
npm run test:ci
```

## 🏗️ Estructura del Proyecto

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Rutas de autenticación
│   ├── api/               # API routes
│   ├── products/          # Páginas de productos
│   ├── checkout/          # Proceso de checkout
│   └── profile/           # Gestión de perfil
├── components/            # Componentes reutilizables
│   ├── ui/               # Componentes base
│   ├── forms/            # Formularios
│   └── audit/            # Componentes de auditoría
├── contexts/             # React Contexts
├── lib/                  # Utilidades y configuración
├── types/                # Definiciones de tipos
└── __tests__/            # Tests
```

## 🔐 Configuración de Autenticación

### Supabase Auth

La autenticación está configurada con Supabase Auth. Las configuraciones incluyen:

- **Email/Password** - Autenticación tradicional
- **Magic Links** - Autenticación sin contraseña
- **Google OAuth** - Autenticación social
- **Row Level Security** - Seguridad a nivel de fila

### Configurar Google OAuth

1. **Ve a Google Cloud Console**
2. **Crea un proyecto** o selecciona uno existente
3. **Habilita Google+ API**
4. **Crea credenciales OAuth 2.0**
5. **Configura las URLs de redirección**:
   - `https://your-project.supabase.co/auth/v1/callback`

## 🎨 Configuración de Estilos

### Tailwind CSS

El proyecto usa Tailwind CSS para estilos. La configuración incluye:

```javascript
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'adelca-red': '#c41e3a',
        'adelca-dark': '#8b0000',
        'adelca-gold': '#ffd700',
      }
    }
  }
}
```

### Colores de ADELCA

```css
:root {
  --adelca-primary: #c41e3a;
  --adelca-secondary: #8b0000;
  --adelca-accent: #ff6b6b;
  --adelca-gold: #ffd700;
  --adelca-steel: #6b7280;
}
```

## 📱 Configuración de Responsive Design

El proyecto está optimizado para:

- **Mobile First** - Diseño móvil primero
- **Breakpoints** - sm, md, lg, xl, 2xl
- **Touch Friendly** - Botones y enlaces optimizados
- **Performance** - Imágenes optimizadas

## 🔍 Configuración de Búsqueda

### Algolia (Opcional)

Para búsqueda avanzada, configura Algolia:

```env
# .env.local
ALGOLIA_APP_ID=your_app_id
ALGOLIA_API_KEY=your_api_key
ALGOLIA_INDEX_NAME=adelca_products
```

## 🚀 Deployment

### Vercel (Recomendado)

1. **Conecta tu repositorio** a Vercel
2. **Configura las variables de entorno**
3. **Deploy automático** en cada push

### Variables de Entorno para Producción

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_PROJECT_REF=
```

## 🐛 Debugging

### Herramientas de Debug

```bash
# Debug con Node.js inspector
npm run dev -- --inspect

# Debug específico de Next.js
NODE_OPTIONS='--inspect' npm run dev
```

### Logs de Desarrollo

```javascript
// En tu código
console.log('Debug info:', data);

// En el navegador
// Abre DevTools > Console
```

### Supabase Debug

```bash
# Logs de Supabase local
supabase logs

# Estado de servicios
supabase status
```

## 📚 Recursos Adicionales

### Documentación Oficial

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

### Herramientas Útiles

- [Supabase Dashboard](https://supabase.com/dashboard)
- [Vercel Dashboard](https://vercel.com/dashboard)
- [Postman](https://www.postman.com/) - Para testing de APIs

## 🤝 Contribuir

### Flujo de Trabajo

1. **Fork** el repositorio
2. **Crea una rama** para tu feature
3. **Desarrolla** tu funcionalidad
4. **Escribe tests** para tu código
5. **Ejecuta tests** y linting
6. **Crea un Pull Request**

### Estándares de Código

- **TypeScript** - Tipado estático obligatorio
- **ESLint** - Cumplir reglas de linting
- **Prettier** - Formato de código consistente
- **Tests** - Cobertura mínima del 70%

### Commits

Usa [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new product search functionality
fix: resolve cart persistence issue
docs: update API documentation
test: add tests for checkout flow
```

---

<div className="text--center margin-top--lg">
  <p>
    <strong>¿Listo para desarrollar?</strong> Continúa con la guía de arquitectura.
  </p>
  <a className="button button--primary" href="/docs/developer-guide/architecture">
    Siguiente: Arquitectura →
  </a>
</div>
