import clsx from 'clsx';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  Svg: React.ComponentType<React.ComponentProps<'svg'>>;
  description: JSX.Element;
};

const FeatureList: FeatureItem[] = [
  {
    title: '🛒 Carrito Inteligente',
    Svg: require('@site/static/img/cart-icon.svg').default,
    description: (
      <>
        Sistema de carrito avanzado con persistencia de datos, cálculo automático 
        de totales y gestión de inventario en tiempo real.
      </>
    ),
  },
  {
    title: '🔐 Seguridad Robusta',
    Svg: require('@site/static/img/security-icon.svg').default,
    description: (
      <>
        Autenticación segura con OAuth, Row Level Security y auditoría completa 
        de todas las acciones del sistema.
      </>
    ),
  },
  {
    title: '📱 Diseño Responsivo',
    Svg: require('@site/static/img/mobile-icon.svg').default,
    description: (
      <>
        Interfaz adaptativa que funciona perfectamente en dispositivos móviles, 
        tablets y escritorio con diseño inspirado en Amazon.
      </>
    ),
  },
  {
    title: '⚡ Performance Optimizada',
    Svg: require('@site/static/img/speed-icon.svg').default,
    description: (
      <>
        Construido con Next.js 14, TypeScript y Supabase para máxima 
        performance y escalabilidad.
      </>
    ),
  },
  {
    title: '🧪 Testing Completo',
    Svg: require('@site/static/img/testing-icon.svg').default,
    description: (
      <>
        Suite completa de tests con Jest y React Testing Library, 
        asegurando calidad y estabilidad del código.
      </>
    ),
  },
  {
    title: '📊 Analytics Integrado',
    Svg: require('@site/static/img/analytics-icon.svg').default,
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
