# Bienvenido a ADELCA E-commerce

import {Card, FeatureList} from '@site/src/components/CustomComponents';

<div className="hero hero--primary">
  <div className="container">
    <h1 className="hero__title">ADELCA E-commerce</h1>
    <p className="hero__subtitle">
      Plataforma de comercio electrónico moderna para productos de acero
    </p>
    <div className="hero__buttons">
      <a className="button button--secondary button--lg" href="/docs/user-guide/getting-started">
        Comenzar - 5min ⏱️
      </a>
    </div>
  </div>
</div>

## ¿Qué es ADELCA E-commerce?

ADELCA E-commerce es una plataforma de comercio electrónico moderna y robusta diseñada específicamente para la venta de productos de acero. Desarrollada con tecnologías de vanguardia como **Next.js**, **Supabase**, y **TypeScript**, ofrece una experiencia de usuario excepcional tanto para clientes como para administradores.

### 🏭 Sobre ADELCA

ADELCA (Aceros del Ecuador) es una empresa líder en la producción y comercialización de acero en Ecuador desde 1963. Con más de 60 años de experiencia, ADELCA se ha consolidado como un referente en la industria siderúrgica ecuatoriana.

## ✨ Características Principales

<div className="row">
  <div className="col col--6">
    <Card>
      <h3>🛒 Carrito de Compras Inteligente</h3>
      <p>
        Sistema de carrito avanzado con persistencia de datos, cálculo automático de totales, 
        y gestión de inventario en tiempo real.
      </p>
    </Card>
  </div>
  <div className="col col--6">
    <Card>
      <h3>🔐 Autenticación Segura</h3>
      <p>
        Sistema de autenticación robusto con soporte para email/password, OTP, 
        y autenticación social con Google.
      </p>
    </Card>
  </div>
</div>

<div className="row">
  <div className="col col--6">
    <Card>
      <h3>📱 Diseño Responsivo</h3>
      <p>
        Interfaz adaptativa que funciona perfectamente en dispositivos móviles, 
        tablets y escritorio.
      </p>
    </Card>
  </div>
  <div className="col col--6">
    <Card>
      <h3>🎨 UI/UX Moderna</h3>
      <p>
        Diseño inspirado en Amazon con los colores corporativos de ADELCA, 
        ofreciendo una experiencia familiar y profesional.
      </p>
    </Card>
  </div>
</div>

## 🚀 Funcionalidades Clave

<FeatureList>
  <li>Catálogo de productos con búsqueda avanzada</li>
  <li>Sistema de categorías jerárquico</li>
  <li>Gestión de inventario en tiempo real</li>
  <li>Proceso de checkout optimizado</li>
  <li>Historial de pedidos</li>
  <li>Gestión de perfiles de usuario</li>
  <li>Sistema de direcciones múltiples</li>
  <li>Auditoría completa de acciones</li>
  <li>Panel de administración</li>
  <li>Integración con sistemas de pago</li>
</FeatureList>

## 🛠️ Stack Tecnológico

### Frontend
- **Next.js 14** - Framework React con App Router
- **TypeScript** - Tipado estático para mayor robustez
- **Tailwind CSS** - Estilos utilitarios y responsive design
- **React Context** - Gestión de estado global

### Backend & Base de Datos
- **Supabase** - Backend-as-a-Service completo
- **PostgreSQL** - Base de datos relacional robusta
- **Row Level Security (RLS)** - Seguridad a nivel de fila
- **Real-time subscriptions** - Actualizaciones en tiempo real

### Autenticación & Seguridad
- **Supabase Auth** - Autenticación segura
- **OAuth 2.0** - Integración con Google
- **Magic Links** - Autenticación sin contraseña
- **JWT Tokens** - Tokens seguros para sesiones

### Testing & Calidad
- **Jest** - Framework de testing
- **React Testing Library** - Testing de componentes
- **TypeScript** - Tipado estático
- **ESLint** - Análisis de código

## 📊 Arquitectura del Sistema

```mermaid
graph TB
    A[Usuario] --> B[Next.js Frontend]
    B --> C[Supabase Auth]
    B --> D[Supabase Database]
    B --> E[Supabase Storage]
    
    C --> F[Autenticación]
    D --> G[PostgreSQL]
    E --> H[Archivos]
    
    I[Admin Panel] --> D
    J[API Routes] --> D
    
    subgraph "Seguridad"
        K[RLS Policies]
        L[JWT Tokens]
        M[Audit Logs]
    end
    
    D --> K
    C --> L
    B --> M
```

## 🎯 Casos de Uso

### Para Clientes
- **Búsqueda de productos** por categoría, código o nombre
- **Comparación de precios** y especificaciones técnicas
- **Gestión del carrito** con persistencia de sesión
- **Checkout seguro** con múltiples métodos de pago
- **Seguimiento de pedidos** en tiempo real
- **Historial completo** de compras

### Para Administradores
- **Gestión de productos** y categorías
- **Control de inventario** en tiempo real
- **Procesamiento de pedidos** eficiente
- **Analytics y reportes** detallados
- **Auditoría completa** de acciones del sistema
- **Gestión de usuarios** y permisos

## 🔧 Configuración Rápida

Para comenzar a usar la plataforma, sigue estos pasos:

1. **Configuración del entorno**
   ```bash
   git clone https://github.com/adelca/ecommerce.git
   cd ecommerce
   npm install
   ```

2. **Variables de entorno**
   ```bash
   cp .env.example .env.local
   # Configura tus variables de Supabase
   ```

3. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   ```

4. **Ejecutar tests**
   ```bash
   npm test
   ```

## 📚 Documentación Disponible

<div className="row">
  <div className="col col--4">
    <Card>
      <h3>👤 Guía de Usuario</h3>
      <p>Aprende a usar la plataforma como cliente</p>
      <a href="/docs/user-guide/getting-started">Comenzar →</a>
    </Card>
  </div>
  <div className="col col--4">
    <Card>
      <h3>👨‍💻 Guía de Desarrollador</h3>
      <p>Documentación técnica para desarrolladores</p>
      <a href="/docs/developer-guide/setup">Comenzar →</a>
    </Card>
  </div>
  <div className="col col--4">
    <Card>
      <h3>🔧 API Reference</h3>
      <p>Documentación completa de la API</p>
      <a href="/docs/api/authentication">Comenzar →</a>
    </Card>
  </div>
</div>

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

- **Email**: soporte@adelca.com
- **Teléfono**: (02) 234-5678
- **Horario**: Lunes a Viernes 8:00-17:00
- **GitHub Issues**: [Reportar problema](https://github.com/adelca/ecommerce/issues)

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](https://github.com/adelca/ecommerce/blob/main/LICENSE) para más detalles.

---

<div className="text--center">
  <p>
    <strong>¿Listo para comenzar?</strong> Explora nuestra documentación completa 
    y comienza a usar ADELCA E-commerce hoy mismo.
  </p>
  <a className="button button--primary button--lg" href="/docs/user-guide/getting-started">
    Comenzar Ahora
  </a>
</div>
