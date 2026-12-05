import { ArrowRightOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Layout, Menu, type MenuProps } from 'antd';
import { useState } from 'react';
import '../../App.css';
import Rodape from '../components/barraInferior';
import LinkHome from '../components/link_home';
import Contato from './Contato';
import Inicio from './Inicio';
import Sobre from './Sobre';
import Catalogo from './catalogo';

const { Header, Content, Footer } = Layout,
  items = [
    { key: '#inicio', label: 'Home' },
    { key: '#catalogo', label: 'Catálogo' },
    { key: '#sobre', label: 'Sobre' },
    { key: '#contato', label: 'Contato' },
  ],
  whatsappLink = (message: string) =>
    `https://wa.me/5585996623379?text=${encodeURIComponent(message)}`,
  fundo = '#000';

export default function Home() {
  const [selectedKey, setSelectedKey] = useState('#inicio'),
    handleMenuClick: MenuProps['onClick'] = (e) => {
      setSelectedKey(e.key);
    };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#7252e8',
          colorText: '#3f366a',
          colorTextSecondary: '#706d7e',
          borderRadius: 12,
          fontFamily: "'Segoe UI', Arial, sans-serif",
        },
      }}
    >
      <Layout style={{ minHeight: '100vh', background: fundo }}>
        <Header
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            background: fundo,
          }}
        >
          <LinkHome />
          <Menu
            className="main-nav"
            aria-label="Navegação principal"
            theme="dark"
            mode="horizontal"
            onClick={handleMenuClick}
            items={items}
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              justifyContent: 'center',
              borderBottom: 0,
              background: fundo,
            }}
          />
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
        </Header>
        <Content style={{ padding: '0 48px' }}>
          <div
            style={{
              minHeight: 280,
              padding: 24,
            }}
          >
            {selectedKey === '#inicio' && <Inicio />}
            {selectedKey === '#catalogo' && <Catalogo />}
            {selectedKey === '#sobre' && <Sobre />}
            {selectedKey === '#contato' && <Contato />}
          </div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          <Rodape />
        </Footer>
      </Layout>
    </ConfigProvider>
  );
}
