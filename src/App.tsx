import {
  ArrowRightOutlined,
  BoxPlotOutlined,
  CheckCircleFilled,
  ExperimentOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { Button, Card, ConfigProvider, Tag } from 'antd';
import './App.css';
import logoMoldarium3D from './assets/svgs/logo_moldarium3d.svg';

const benefits = [
  {
    icon: <ExperimentOutlined />,
    title: 'Detalhes de alta definição',
    description: 'Resina para formas precisas e acabamento cuidadoso.',
  },
  {
    icon: <SettingOutlined />,
    title: 'Feito para o seu projeto',
    description: 'Cada peça é pensada a partir da sua necessidade.',
  },
  {
    icon: <SafetyCertificateOutlined />,
    title: 'Acompanhamento próximo',
    description: 'Alinhamos os detalhes antes de iniciar a produção.',
  },
];

const whatsappLink = (message: string) =>
  `https://wa.me/5585996623379?text=${encodeURIComponent(message)}`;

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#7252e8',
          colorText: '#282536',
          colorTextSecondary: '#706d7e',
          borderRadius: 12,
          fontFamily: "'Segoe UI', Arial, sans-serif",
        },
      }}
    >
      <div className="site-shell" id="inicio">
        <div className="announcement">
          Peças personalizadas impressas em resina
          <span aria-hidden="true"> · </span>
          <a href="#como-funciona">Veja como funciona</a>
          <ArrowRightOutlined aria-hidden="true" />
        </div>

        <header className="site-header">
          <a className="brand" href="#inicio" aria-label="Moldarium 3D, início">
            <span className="brand-logo" aria-hidden="true">
              <img src={logoMoldarium3D} className="logo" alt="Moldarium 3D" />
            </span>
            <span className="brand-copy">
              <strong>
                MOLDARIUM<span>3D</span>
              </strong>
              <small>IMPRESSÃO EM RESINA</small>
            </span>
          </a>

          <nav className="main-nav" aria-label="Navegação principal">
            <a>Catálogo</a>
            <a href="#catalogo">O que fazemos</a>
            <a href="#diferenciais">Por que resina</a>
            <a href="#como-funciona">Como funciona</a>
          </nav>

          <Button
            className="header-cta"
            href={whatsappLink(
              'Olá! Gostaria de pedir um orçamento para uma peça personalizada em resina.',
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Pedir orçamento <ArrowRightOutlined />
          </Button>
        </header>

        <main>
          <section className="hero-section">
            <div className="hero-copy">
              <Tag className="eyebrow">
                <span className="eyebrow-dot" />
                DO SEU PROJETO PARA O MUNDO REAL
              </Tag>
              <h1>
                Sua ideia.
                <br />
                <span>Sua peça.</span>
                <br />
                Feita em resina.
              </h1>
              <p className="hero-description">
                Damos forma a miniaturas, protótipos e peças personalizadas com
                a precisão e o cuidado que o seu projeto merece.
              </p>
              <div className="hero-actions">
                <Button
                  type="primary"
                  size="large"
                  href={whatsappLink(
                    'Olá! Gostaria de pedir um orçamento para uma peça personalizada impressa em resina.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<ArrowRightOutlined />}
                  iconPlacement="end"
                >
                  Pedir um orçamento
                </Button>
                <a className="text-link" href="#como-funciona">
                  Como funciona <ArrowRightOutlined />
                </a>
              </div>
              <div className="hero-assurance">
                <CheckCircleFilled />
                Produção sob encomenda, do seu jeito
              </div>
            </div>

            <div
              className="hero-art"
              aria-label="Visualização de uma peça em resina"
            >
              <div className="hero-orbit hero-orbit-one" />
              <div className="hero-orbit hero-orbit-two" />
              <div className="hero-glow" />
              <div className="hero-grid" />
              <div className="hero-object">
                <div className="object-top" />
                <div className="object-side" />
                <div className="object-highlight" />
              </div>
              <div className="hero-caption">
                <span className="caption-icon">
                  <ExperimentOutlined />
                </span>
                <span>
                  <strong>Precisão em cada detalhe</strong>
                  <small>Impressão 3D em resina</small>
                </span>
              </div>
              <div className="hero-stamp">
                <StarOutlined />
                <span>
                  CRIADO
                  <br />
                  PARA VOCÊ
                </span>
              </div>
            </div>
          </section>

          <section className="benefits-strip" id="diferenciais">
            {benefits.map((benefit) => (
              <article className="benefit-item" key={benefit.title}>
                <span className="benefit-icon" aria-hidden="true">
                  {benefit.icon}
                </span>
                <div>
                  <h2>{benefit.title}</h2>
                  <p>{benefit.description}</p>
                </div>
              </article>
            ))}
          </section>

          <section className="catalog-section section-wrap" id="catalogo">
            <div className="section-heading">
              <div>
                <Tag className="section-kicker">FEITO SOB MEDIDA</Tag>
                <h2>O que você quer criar?</h2>
                <p>
                  Da primeira ideia à peça pronta: conte o que imaginou e vamos
                  encontrar o melhor caminho.
                </p>
              </div>
              <span className="section-aside">
                Peças únicas começam com boas ideias.
              </span>
            </div>

            <div className="product-grid">
              <Card className="product-card" variant="borderless">
                <div className="product-art art-miniatures">
                  <div className="art-glow" />
                  <div className="miniature-shape">
                    <span />
                    <span />
                    <span />
                  </div>
                  <Tag className="art-label">DETALHES QUE ENCANTAM</Tag>
                </div>
                <div className="product-content">
                  <span className="product-category">PARA COLECIONAR</span>
                  <h3>Miniaturas & colecionáveis</h3>
                  <p>
                    Personagens, modelos e objetos em escala com formas
                    definidas e acabamento detalhado.
                  </p>
                  <a
                    className="product-link"
                    href={whatsappLink(
                      'Olá! Gostaria de pedir um orçamento para uma miniatura ou peça colecionável em resina.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Orçar uma miniatura <ArrowRightOutlined />
                  </a>
                </div>
              </Card>
              <Card className="product-card" variant="borderless">
                <div className="product-art art-prototypes">
                  <div className="art-glow" />
                  <div className="prototype-shape">
                    <SettingOutlined />
                  </div>
                  <Tag className="art-label">IDEIA EM TESTE?</Tag>
                </div>
                <div className="product-content">
                  <span className="product-category">PARA DESENVOLVER</span>
                  <h3>Protótipos & peças técnicas</h3>
                  <p>
                    Transforme um desenho ou arquivo 3D em uma peça para
                    visualizar, testar ou apresentar.
                  </p>
                  <a
                    className="product-link"
                    href={whatsappLink(
                      'Olá! Gostaria de conversar sobre um protótipo ou peça técnica impressa em resina.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Orçar um protótipo <ArrowRightOutlined />
                  </a>
                </div>
              </Card>
              <Card className="product-card" variant="borderless">
                <div className="product-art art-design">
                  <div className="art-glow" />
                  <div className="design-shape">
                    <StarOutlined />
                  </div>
                  <Tag className="art-label">DO SEU JEITO</Tag>
                </div>
                <div className="product-content">
                  <span className="product-category">PARA PRESENTEAR</span>
                  <h3>Decoração & presentes</h3>
                  <p>
                    Criações personalizadas para dar vida a um espaço ou
                    transformar uma ideia em presente.
                  </p>
                  <a
                    className="product-link"
                    href={whatsappLink(
                      'Olá! Gostaria de pedir um orçamento para uma peça personalizada de decoração ou presente.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Orçar uma criação <ArrowRightOutlined />
                  </a>
                </div>
              </Card>
            </div>
            <p className="catalog-note">
              Como cada projeto é diferente, o valor é definido conforme o
              modelo, o tamanho e o acabamento.
            </p>
          </section>

          <section className="process-section" id="como-funciona">
            <div className="process-inner">
              <div className="process-intro">
                <Tag className="section-kicker">SIMPLES ASSIM</Tag>
                <h2>
                  Da sua cabeça
                  <br />
                  para as suas mãos.
                </h2>
                <p>
                  Você traz a ideia. A gente ajuda a transformá-la em uma peça
                  feita para você.
                </p>
                <Button
                  type="primary"
                  size="large"
                  href={whatsappLink(
                    'Olá! Gostaria de conversar sobre uma ideia para impressão 3D em resina.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<ArrowRightOutlined />}
                  iconPlacement="end"
                >
                  Conversar sobre meu projeto
                </Button>
              </div>
              <div className="process-steps">
                <article className="process-step">
                  <span className="step-number">01</span>
                  <div>
                    <h3>Conte sua ideia</h3>
                    <p>
                      Compartilhe um arquivo 3D, imagem, desenho ou uma
                      descrição do que precisa.
                    </p>
                  </div>
                </article>
                <article className="process-step">
                  <span className="step-number">02</span>
                  <div>
                    <h3>Alinhamos os detalhes</h3>
                    <p>
                      Conversamos sobre dimensões, acabamento e possibilidades
                      antes de produzir.
                    </p>
                  </div>
                </article>
                <article className="process-step">
                  <span className="step-number">03</span>
                  <div>
                    <h3>Sua peça ganha forma</h3>
                    <p>
                      Com tudo aprovado, sua criação segue para impressão em
                      resina.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <section className="closing-cta">
            <div className="closing-icon" aria-hidden="true">
              <BoxPlotOutlined />
            </div>
            <div>
              <span className="closing-kicker">
                SUA PRÓXIMA IDEIA COMEÇA AQUI
              </span>
              <h2>Vamos criar algo único?</h2>
              <p>Explore as possibilidades e imagine sua próxima peça.</p>
            </div>
            <Button
              size="large"
              href={whatsappLink(
                'Olá! Quero conversar sobre um projeto personalizado impresso em resina.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              icon={<ArrowRightOutlined />}
              iconPlacement="end"
            >
              Falar sobre meu projeto
            </Button>
          </section>
        </main>

        <footer className="site-footer">
          <a className="footer-brand" href="#inicio">
            <BoxPlotOutlined />
            MOLDARIUM<span>3D</span>
          </a>
          <span>Peças personalizadas, impressas em resina.</span>
          <a href="#inicio" className="back-to-top">
            Voltar ao início ↑
          </a>
        </footer>
      </div>
    </ConfigProvider>
  );
}

export default App;
