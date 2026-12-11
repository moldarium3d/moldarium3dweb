import {
  ArrowRightOutlined,
  CheckCircleFilled,
  DownOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  ConfigProvider,
  Dropdown,
  Layout,
  Menu,
  type MenuProps,
} from 'antd';
import { FirebaseError } from 'firebase/app';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../App.css';
import { auth } from '../../firebase';
import Rodape from '../components/barraInferior';
import LinkHome from '../components/link_home';
import Catalogo from './Catalogo';
import Contato from './Contato';
import Inicio from './Inicio';
import Sobre from './Sobre';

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
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<User | null>(null);
  const [authPronto, setAuthPronto] = useState(false);
  const [erroAuth, setErroAuth] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState('#inicio'),
    handleMenuClick: MenuProps['onClick'] = (e) => {
      setSelectedKey(e.key);
    };

  useEffect(
    () =>
      onAuthStateChanged(
        auth,
        (user) => {
          setUsuario(user);
          setAuthPronto(true);
          setErroAuth(null);
        },
        (error) => {
          setAuthPronto(true);
          setErroAuth(
            error instanceof FirebaseError
              ? `Não foi possível verificar a sessão (erro do Firebase: ${error.code}).`
              : 'Não foi possível verificar a sessão do usuário.',
          );
        },
      ),
    [],
  );

  const sair = async () => {
    setErroAuth(null);
    try {
      await signOut(auth);
    } catch (error) {
      setErroAuth(
        error instanceof FirebaseError
          ? `Não foi possível sair da conta (erro do Firebase: ${error.code}).`
          : 'Não foi possível sair da conta. Tente novamente.',
      );
    }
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
          className="home-header"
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
          {!authPronto ? (
            <Button
              shape="circle"
              loading
              disabled
              aria-label="Verificando sessão"
            />
          ) : usuario ? (
            <Dropdown
              placement="bottomRight"
              trigger={['click']}
              menu={{
                items: [
                  {
                    key: 'account',
                    label: (
                      <div className="account-menu-user">
                        <span>Conectado como</span>
                        <strong>
                          {usuario.displayName ||
                            usuario.email ||
                            'Conta conectada'}
                        </strong>
                      </div>
                    ),
                    disabled: true,
                  },
                  { type: 'divider' },
                  {
                    key: 'logout',
                    icon: <LogoutOutlined />,
                    label: 'Sair da conta',
                  },
                ],
                onClick: ({ key }) => {
                  if (key === 'logout') {
                    void sair();
                  }
                },
              }}
            >
              <Button
                className="account-trigger"
                icon={<CheckCircleFilled />}
                aria-label="Conta conectada. Abrir opções da conta"
              >
                <span className="account-trigger-label">
                  {usuario.displayName ||
                    usuario.email?.split('@')[0] ||
                    'Minha conta'}
                </span>
                <DownOutlined />
              </Button>
            </Dropdown>
          ) : (
            <Button
              id="user"
              shape="circle"
              icon={<UserOutlined />}
              aria-label="Entrar/Criar conta"
              title="Entrar/Criar conta"
              onClick={() => navigate('/login')}
            />
          )}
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
        {erroAuth && (
          <Alert
            type="error"
            showIcon
            title={erroAuth}
            style={{ margin: '12px 24px' }}
          />
        )}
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
