// Temporary type until dependencies are installed
type SidebarsConfig = any;

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Guía de Usuario',
      items: [
        'user-guide/getting-started',
        'user-guide/authentication',
        'user-guide/browsing-products',
        'user-guide/shopping-cart',
        'user-guide/checkout',
        'user-guide/order-management',
        'user-guide/profile-management',
      ],
    },
    {
      type: 'category',
      label: 'Guía de Desarrollador',
      items: [
        'developer-guide/setup',
        'developer-guide/architecture',
        'developer-guide/database',
        'developer-guide/authentication-system',
        'developer-guide/security',
        'developer-guide/testing',
        'developer-guide/deployment',
      ],
    },
    {
      type: 'category',
      label: 'Administración',
      items: [
        'admin/dashboard',
        'admin/user-management',
        'admin/product-management',
        'admin/order-management',
        'admin/analytics',
        'admin/audit-logs',
      ],
    },
    {
      type: 'category',
      label: 'Configuración',
      items: [
        'configuration/environment',
        'configuration/supabase',
        'configuration/email',
        'configuration/payment',
        'configuration/shipping',
      ],
    },
  ],
  apiSidebar: [
    {
      type: 'category',
      label: 'API Reference',
      items: [
        'api/authentication',
        'api/products',
        'api/categories',
        'api/orders',
        'api/users',
        'api/audit',
        'api/errors',
      ],
    },
    {
      type: 'category',
      label: 'Database Schema',
      items: [
        'database/overview',
        'database/tables',
        'database/relationships',
        'database/security',
        'database/migrations',
      ],
    },
    {
      type: 'category',
      label: 'SDKs',
      items: [
        'sdk/typescript',
        'sdk/react',
        'sdk/nextjs',
      ],
    },
  ],
};

export default sidebars;
