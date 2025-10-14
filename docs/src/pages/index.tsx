// Temporary imports until dependencies are installed
const clsx = (...args: any[]) => args.filter(Boolean).join(' ');

// Mock components until dependencies are installed
const Link = ({ children, to, className, ...props }: any) => (
  <a href={to} className={className} {...props}>{children}</a>
);

const useDocusaurusContext = () => ({
  siteConfig: {
    title: 'ADELCA E-commerce',
    tagline: 'Plataforma de comercio electrónico para productos de acero'
  }
});

const Layout = ({ children, title, description, ...props }: any) => (
  <div {...props}>{children}</div>
);

const Heading = ({ children, as: Component = 'h1', ...props }: any) => {
  const Tag = Component as keyof JSX.IntrinsicElements;
  return <Tag {...props}>{children}</Tag>;
};

const HomepageFeatures = () => (
  <section>
    <h2>Características Principales</h2>
    <p>Plataforma moderna con carrito inteligente, seguridad robusta y diseño responsivo.</p>
  </section>
);

// Mock styles
const styles = {
  heroBanner: 'hero-banner',
  buttons: 'buttons'
};

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/docs/intro">
            Comenzar - 5min ⏱️
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home(): JSX.Element {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title} - Documentación`}
      description="Plataforma de comercio electrónico moderna para productos de acero de ADELCA">
      <HomepageHeader />
      <main>
        <HomepageFeatures />
      </main>
    </Layout>
  );
}
