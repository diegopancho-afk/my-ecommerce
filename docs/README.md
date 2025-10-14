# ADELCA E-commerce Documentation

Documentación completa de la plataforma ADELCA E-commerce, construida con [Docusaurus](https://docusaurus.io/).

## 🚀 Inicio Rápido

### Instalación

```bash
cd docs
npm install
```

### Desarrollo Local

```bash
npm start
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Build para Producción

```bash
npm run build
```

### Deploy

```bash
npm run deploy
```

## 📁 Estructura

```
docs/
├── docs/                    # Documentación en Markdown
│   ├── intro.md            # Página de introducción
│   ├── user-guide/         # Guías de usuario
│   ├── developer-guide/    # Guías de desarrollador
│   ├── admin/              # Documentación de administración
│   ├── configuration/      # Guías de configuración
│   └── api/                # Documentación de API
├── blog/                   # Blog posts
├── src/                    # Componentes React personalizados
│   ├── components/         # Componentes reutilizables
│   ├── css/               # Estilos personalizados
│   └── pages/             # Páginas adicionales
├── static/                # Archivos estáticos
│   └── img/              # Imágenes
├── docusaurus.config.ts   # Configuración de Docusaurus
├── sidebars.ts           # Configuración de navegación
└── package.json          # Dependencias
```

## 📝 Escribir Documentación

### Nuevas Páginas

1. Crea un archivo `.md` en el directorio apropiado
2. Agrega la entrada en `sidebars.ts`
3. Usa frontmatter para metadatos:

```markdown
---
id: my-page
title: Mi Página
sidebar_position: 1
---

# Mi Página

Contenido de la página...
```

### Componentes Personalizados

Los componentes React personalizados van en `src/components/` y se pueden importar en las páginas:

```jsx
import {MyComponent} from '@site/src/components/MyComponent';

<MyComponent prop="value" />
```

### Estilos

Los estilos personalizados van en `src/css/custom.css` y se aplican globalmente.

## 🎨 Personalización

### Colores de ADELCA

Los colores corporativos están definidos en `src/css/custom.css`:

- **Primario**: #c41e3a (Rojo ADELCA)
- **Secundario**: #8b0000 (Rojo oscuro)
- **Acento**: #ff6b6b (Rojo claro)
- **Oro**: #ffd700 (Dorado)

### Configuración

Edita `docusaurus.config.ts` para:

- Cambiar el título y tagline
- Configurar la navegación
- Agregar plugins
- Configurar temas

## 📚 Recursos

- [Docusaurus Documentation](https://docusaurus.io/docs)
- [MDX Documentation](https://mdxjs.com/)
- [React Documentation](https://reactjs.org/docs)

## 🤝 Contribuir

1. Fork el repositorio
2. Crea una rama para tu feature
3. Escribe tu documentación
4. Crea un Pull Request

## 📞 Soporte

Para preguntas sobre la documentación:

- **Email**: docs@adelca.com
- **GitHub Issues**: [Crear issue](https://github.com/adelca/ecommerce/issues)
- **Discussions**: [GitHub Discussions](https://github.com/adelca/ecommerce/discussions)
