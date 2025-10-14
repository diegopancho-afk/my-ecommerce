// Temporary imports until dependencies are installed
const clsx = (...args: any[]) => args.filter(Boolean).join(' ');

const Heading = ({ children, as: Component = 'h2', ...props }: any) => {
  const Tag = Component as keyof JSX.IntrinsicElements;
  return <Tag {...props}>{children}</Tag>;
};

// Mock styles
const styles = {
  features: 'features',
  featureSvg: 'feature-svg'
};

type FeatureItem = {
  title: string;
  Svg: React.ComponentType<React.ComponentProps<'svg'>>;
  description: JSX.Element;
};

// Mock SVG components
const CartIcon = (props: any) => (
  <svg width="200" height="200" viewBox="0 0 200 200" {...props}>
    <rect x="50" y="50" width="100" height="100" fill="#c41e3a" rx="10"/>
    <text x="100" y="110" textAnchor="middle" fill="white" fontSize="24">🛒</text>
  </svg>
);

const SecurityIcon = (props: any) => (
  <svg width="200" height="200" viewBox="0 0 200 200" {...props}>
    <rect x="50" y="50" width="100" height="100" fill="#c41e3a" rx="10"/>
    <text x="100" y="110" textAnchor="middle" fill="white" fontSize="24">🔐</text>
  </svg>
);

const MobileIcon = (props: any) => (
  <svg width="200" height="200" viewBox="0 0 200 200" {...props}>
    <rect x="50" y="50" width="100" height="100" fill="#c41e3a" rx="10"/>
    <text x="100" y="110" textAnchor="middle" fill="white" fontSize="24">📱</text>
  </svg>
);

const SpeedIcon = (props: any) => (
  <svg width="200" height="200" viewBox="0 0 200 200" {...props}>
    <rect x="50" y="50" width="100" height="100" fill="#c41e3a" rx="10"/>
    <text x="100" y="110" textAnchor="middle" fill="white" fontSize="24">⚡</text>
  </svg>
);

const TestingIcon = (props: any) => (
  <svg width="200" height="200" viewBox="0 0 200 200" {...props}>
    <rect x="50" y="50" width="100" height="100" fill="#c41e3a" rx="10"/>
    <text x="100" y="110" textAnchor="middle" fill="white" fontSize="24">🧪</text>
  </svg>
);

const AnalyticsIcon = (props: any) => (
  <svg width="200" height="200" viewBox="0 0 200 200" {...props}>
    <rect x="50" y="50" width="100" height="100" fill="#c41e3a" rx="10"/>
    <text x="100" y="110" textAnchor="middle" fill="white" fontSize="24">📊</text>
  </svg>
);

const FeatureList: FeatureItem[] = [
  {
    title: '🛒 Carrito Inteligente',
    Svg: CartIcon,
    description: (
      <>
        Sistema de carrito avanzado con persistencia de datos, cálculo automático 
        de totales y gestión de inventario en tiempo real.
      </>
    ),
  },
  {
    title: '🔐 Seguridad Robusta',
    Svg: SecurityIcon,
    description: (
      <>
        Autenticación segura con OAuth, Row Level Security y auditoría completa 
        de todas las acciones del sistema.
      </>
    ),
  },
  {
    title: '📱 Diseño Responsivo',
    Svg: MobileIcon,
    description: (
      <>
        Interfaz adaptativa que funciona perfectamente en dispositivos móviles, 
        tablets y escritorio con diseño inspirado en Amazon.
      </>
    ),
  },
  {
    title: '⚡ Performance Optimizada',
    Svg: SpeedIcon,
    description: (
      <>
        Construido con Next.js 14, TypeScript y Supabase para máxima 
        performance y escalabilidad.
      </>
    ),
  },
  {
    title: '🧪 Testing Completo',
    Svg: TestingIcon,
    description: (
      <>
        Suite completa de tests con Jest y React Testing Library, 
        asegurando calidad y estabilidad del código.
      </>
    ),
  },
  {
    title: '📊 Analytics Integrado',
    Svg: AnalyticsIcon,
    description: (
      <>
        Sistema de auditoría completo con tracking de todas las acciones 
        de usuarios y administradores.
      </>
    ),
  },
];

function Feature({title, Svg, description}: FeatureItem) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center">
        <Svg className={styles.featureSvg} role="img" />
      </div>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): JSX.Element {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          <div className="col col--12">
            <div className="text--center margin-bottom--lg">
              <Heading as="h2">¿Por qué elegir ADELCA E-commerce?</Heading>
              <p>
                Una plataforma moderna, segura y escalable diseñada específicamente 
                para la industria del acero ecuatoriana.
              </p>
            </div>
          </div>
        </div>
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
