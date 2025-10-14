// Temporary types until dependencies are installed
type Config = any;
type PresetOptions = any;
type ThemeConfig = any;

// Temporary prism themes until dependencies are installed
const prismThemes = {
  github: 'github',
  dracula: 'dracula'
};

const config: Config = {
  title: 'ADELCA E-commerce',
  tagline: 'Plataforma de comercio electrónico para productos de acero',
  favicon: 'img/favicon.svg',

  // Set the production url of your site here
  url: 'https://adelca-ecommerce.vercel.app',
  // Set the /<baseUrl>/ pathname under which your site is served
  baseUrl: '/',

  // GitHub pages deployment config (optional)
  // organizationName: 'adelca', // Usually your GitHub org/user name.
  // projectName: 'ecommerce', // Usually your repo name.

  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',

  // Internationalization configuration
  i18n: {
    defaultLocale: 'es',
    locales: ['es'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // Please change this to your repo.
          editUrl:
            'https://github.com/adelca/ecommerce/tree/main/docs/',
          showLastUpdateAuthor: true,
          showLastUpdateTime: true,
        },
        blog: {
          showReadingTime: true,
          // Please change this to your repo.
          editUrl:
            'https://github.com/adelca/ecommerce/tree/main/docs/blog/',
          blogSidebarTitle: 'Últimos posts',
          blogSidebarCount: 'ALL',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies PresetOptions,
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    // image: 'img/adelca-social-card.jpg', // Commented out until image is added
    navbar: {
      title: 'ADELCA E-commerce',
      logo: {
        alt: 'ADELCA Logo',
        src: 'img/favicon.svg', // Using favicon as placeholder
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Documentación',
        },
        {
          type: 'docSidebar',
          sidebarId: 'apiSidebar',
          position: 'left',
          label: 'API',
        },
        {to: '/blog', label: 'Blog', position: 'left'},
        {
          href: 'https://github.com/adelca/ecommerce',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentación',
          items: [
            {
              label: 'Introducción',
              to: '/docs/intro',
            },
            {
              label: 'Guía de Usuario',
              to: '/docs/user-guide/getting-started',
            },
            {
              label: 'Guía de Desarrollador',
              to: '/docs/developer-guide/setup',
            },
          ],
        },
        {
          title: 'Recursos',
          items: [
            {
              label: 'Blog',
              to: '/blog',
            },
            {
              label: 'API Reference',
              to: '/docs/api/authentication',
            },
            {
              label: 'Testing',
              to: '/docs/developer-guide/testing',
            },
          ],
        },
        {
          title: 'Comunidad',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/adelca/ecommerce',
            },
            {
              label: 'Issues',
              href: 'https://github.com/adelca/ecommerce/issues',
            },
            {
              label: 'Discussions',
              href: 'https://github.com/adelca/ecommerce/discussions',
            },
          ],
        },
        {
          title: 'ADELCA',
          items: [
            {
              label: 'Sitio Web',
              href: 'https://adelca.com',
            },
            {
              label: 'Contacto',
              href: 'https://adelca.com/contacto',
            },
            {
              label: 'Soporte',
              href: 'mailto:soporte@adelca.com',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} ADELCA - Aceros del Ecuador. Construyendo el progreso desde 1963.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'sql', 'typescript', 'javascript'],
    },
    // Algolia search configuration (commented out until API keys are provided)
    /*
    algolia: {
      // The application ID provided by Algolia
      appId: 'YOUR_APP_ID',

      // Public API key: it is safe to commit it
      apiKey: 'YOUR_SEARCH_API_KEY',

      indexName: 'adelca-ecommerce',

      // Optional: see doc section below
      contextualSearch: true,

      // Optional: Specify domains where the navigation should occur through window.location instead on history.push. Useful when our Algolia config crawls multiple documentation sites and we want to navigate with window.location.href to them.
      externalUrlRegex: 'external\\.com|domain\\.com',

      // Optional: Replace parts of the item URLs from Algolia. Useful when using the same search index for multiple deployments using a different baseUrl. You can use regexp or string in the `replace` method.
      replaceSearchResultPathname: {
        from: '/docs/', // or as RegExp: /\/docs\//
        to: '/',
      },

      // Optional: Algolia search parameters
      searchParameters: {},

      // Optional: path for search page that enabled by default (`false` to disable it)
      searchPagePath: 'search',
    },
    */
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    announcementBar: {
      id: 'support_us',
      content:
        '🎉 ¡Nueva plataforma ADELCA E-commerce disponible! <a target="_blank" rel="noopener noreferrer" href="/docs/intro">Explora las nuevas funcionalidades</a>',
      backgroundColor: '#c41e3a',
      textColor: '#ffffff',
      isCloseable: false,
    },
  } satisfies ThemeConfig,
};

export default config;