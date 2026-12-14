import {
  ArrowLeftOutlined,
  CameraOutlined,
  EnvironmentOutlined,
  HomeOutlined,
  ShoppingOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import {
  Alert,
  Avatar,
  Breadcrumb,
  Button,
  Card,
  Col,
  Grid,
  Menu,
  message,
  Row,
  Spin,
  Statistic,
  Tag,
  Typography,
} from 'antd';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import type { ChangeEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import '../../../App.css';
import { auth } from '../../../firebaseAuth';
import logoMoldarium3D from '../../svgs/logo_m.svg';
import DadosPessoais from './DadosPessoais';
import MeusEnderecos from './MeusEnderecos';
import MeusPedidos from './MeusPedidos';
import './MinhaConta.css';
import type { Endereco, Pedido, Usuario } from './types';
import {
  buscarDadosUsuario,
  listarEnderecos,
  listarPedidosUsuario,
  salvarFotoUsuario,
} from './userProfileService';

const { Text } = Typography;

const secoes = ['dados', 'enderecos', 'pedidos'] as const;
type SecaoConta = (typeof secoes)[number];

const itensMenu: MenuProps['items'] = [
  {
    key: 'dados',
    icon: <UserOutlined />,
    label: 'Dados pessoais',
  },
  {
    key: 'enderecos',
    icon: <EnvironmentOutlined />,
    label: 'Meus endereços',
  },
  {
    key: 'pedidos',
    icon: <ShoppingOutlined />,
    label: 'Meus pedidos',
  },
];

function isSecaoConta(value: string): value is SecaoConta {
  return secoes.some((secao) => secao === value);
}

function iniciais(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase();
}

function mensagemErro(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function LoadingConta({ texto }: { texto: string }) {
  return (
    <div
      role="status"
      style={{
        display: 'flex',
        minHeight: '60vh',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Spin size="large" description={texto} />
    </div>
  );
}

function carregarImagem(file: File): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(file);

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível abrir esse arquivo de imagem.'));
    };
    image.src = objectUrl;
  });
}

function canvasParaBlob(
  canvas: HTMLCanvasElement,
  qualidade: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        reject(new Error('Não foi possível processar a imagem.'));
      },
      'image/jpeg',
      qualidade,
    );
  });
}

function blobParaDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }
      reject(new Error('Não foi possível preparar a imagem.'));
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error('Não foi possível ler a imagem.'));
    };
    reader.readAsDataURL(blob);
  });
}

async function comprimirFoto(file: File): Promise<string> {
  const image = await carregarImagem(file);
  const maxBytes = 250 * 1024;
  const qualities = [0.85, 0.7, 0.55, 0.4];

  for (const maxSide of [512, 384, 256]) {
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Seu navegador não conseguiu processar a imagem.');
    }
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of qualities) {
      const blob = await canvasParaBlob(canvas, quality);
      if (blob.size <= maxBytes) {
        return blobParaDataUrl(blob);
      }
    }
  }

  throw new Error('A imagem não pôde ser reduzida ao tamanho permitido.');
}

export default function MinhaContaPage() {
  const screens = Grid.useBreakpoint();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const [secaoAtiva, setSecaoAtiva] = useState<SecaoConta>('dados');
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [enderecos, setEnderecos] = useState<Endereco[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [enviandoFoto, setEnviandoFoto] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(
        auth,
        (currentUser) => {
          setFirebaseUser(currentUser);
          setAuthLoading(false);
          setAuthError(null);
          setLoadedUid(null);
          setProfileError(null);
        },
        (error) => {
          setAuthError(
            mensagemErro(error, 'Não foi possível verificar sua sessão.'),
          );
          setAuthLoading(false);
        },
      ),
    [],
  );

  useEffect(() => {
    if (authLoading || !firebaseUser) {
      return;
    }

    let active = true;
    const uid = firebaseUser.uid;

    Promise.all([
      buscarDadosUsuario(uid),
      listarEnderecos(uid),
      listarPedidosUsuario(uid),
    ])
      .then(([dados, listaEnderecos, listaPedidos]) => {
        if (!active) {
          return;
        }
        setUsuario(dados);
        setEnderecos(listaEnderecos);
        setPedidos(listaPedidos);
        setLoadedUid(uid);
      })
      .catch((error: unknown) => {
        if (active) {
          setProfileError(
            mensagemErro(
              error,
              'Não foi possível carregar os dados da sua conta.',
            ),
          );
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, firebaseUser, retry]);

  const pedidosEmAndamento = pedidos.filter(
    (pedido) => pedido.status === 'Em andamento',
  ).length;

  const selecionarSecao: MenuProps['onClick'] = ({ key }) => {
    if (isSecaoConta(key)) {
      setSecaoAtiva(key);
    }
  };

  const selecionarFoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) {
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      messageApi.error('Escolha uma imagem JPEG, PNG ou WEBP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      messageApi.error('A imagem original deve ter no máximo 10 MB.');
      return;
    }

    const uid = firebaseUser?.uid;
    if (!uid) {
      messageApi.error(
        'Sua sessão expirou. Entre novamente para alterar a foto.',
      );
      return;
    }

    setEnviandoFoto(true);
    try {
      const fotoDataUrl = await comprimirFoto(file);
      await salvarFotoUsuario(uid, fotoDataUrl);
      setUsuario((atual) => (atual ? { ...atual, fotoDataUrl } : atual));
      messageApi.success('Sua foto de perfil foi atualizada.');
    } catch (error) {
      messageApi.error(
        error instanceof Error
          ? `Não foi possível salvar a foto: ${error.message}`
          : 'Não foi possível salvar a foto. Tente novamente.',
      );
    } finally {
      setEnviandoFoto(false);
    }
  };

  if (authLoading) {
    return <LoadingConta texto="Verificando sua sessão..." />;
  }

  if (authError) {
    return (
      <main className="account-page">
        <div className="account-container">
          <Alert
            type="error"
            showIcon
            title="Não foi possível verificar sua sessão."
            description={authError}
          />
        </div>
      </main>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />;
  }

  if (profileError) {
    return (
      <main className="account-page">
        <div className="account-container">
          <Alert
            type="error"
            showIcon
            title="Não foi possível carregar sua conta."
            description={profileError}
            action={
              <Button
                size="small"
                onClick={() => {
                  setProfileError(null);
                  setLoadedUid(null);
                  setRetry((tentativa) => tentativa + 1);
                }}
              >
                Tentar novamente
              </Button>
            }
          />
        </div>
      </main>
    );
  }

  if (loadedUid !== firebaseUser.uid || !usuario) {
    return <LoadingConta texto="Carregando os dados da sua conta..." />;
  }

  return (
    <>
      {contextHolder}
      <main className="account-page">
        <div className="account-container">
          <div className="account-topbar">
            <Breadcrumb
              items={[
                { title: <Link to="/">Início</Link> },
                { title: 'Minha conta' },
              ]}
            />
            <Avatar
              size={50}
              shape="square"
              icon={<img src={logoMoldarium3D} alt="Logo da Moldarium 3D" />}
            />
            <Link to="/" className="account-back-link">
              <ArrowLeftOutlined /> Voltar à loja
            </Link>
          </div>

          <Card className="account-welcome">
            <div className="account-welcome-content">
              <div className="account-avatar-control">
                <Avatar
                  className="account-avatar"
                  size={68}
                  src={usuario.fotoDataUrl}
                >
                  {iniciais(usuario.nomeCompleto || firebaseUser.email || 'U')}
                </Avatar>
                <input
                  ref={avatarInputRef}
                  aria-label="Selecionar foto de perfil"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  type="file"
                  onChange={selecionarFoto}
                />
                <Button
                  icon={<CameraOutlined />}
                  loading={enviandoFoto}
                  size="small"
                  onClick={() => avatarInputRef.current?.click()}
                >
                  {usuario.fotoDataUrl ? 'Alterar foto' : 'Adicionar foto'}
                </Button>
                <Text className="account-avatar-hint" type="secondary">
                  JPEG, PNG ou WEBP · até 10 MB
                </Text>
              </div>
              <div className="account-welcome-copy">
                <Text type="secondary">Minha conta</Text>
                <h1>
                  Olá,{' '}
                  {
                    (
                      usuario.nomeCompleto ||
                      firebaseUser.displayName ||
                      'cliente'
                    ).split(' ')[0]
                  }
                  !
                </h1>
                <Text>{usuario.email || firebaseUser.email}</Text>
              </div>
              <Tag color="green">Conta ativa</Tag>
            </div>
          </Card>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={8}>
              <Card className="account-summary">
                <Statistic
                  title="Pedidos realizados"
                  value={pedidos.length}
                  prefix={<ShoppingOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="account-summary">
                <Statistic
                  title="Pedidos em andamento"
                  value={pedidosEmAndamento}
                  prefix={<WalletOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="account-summary">
                <Statistic
                  title="Endereços salvos"
                  value={enderecos.length}
                  prefix={<HomeOutlined />}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[20, 20]} align="top">
            <Col xs={24} lg={6}>
              <Card className="account-sidebar">
                <Menu
                  aria-label="Seções da conta"
                  mode={screens.md ? 'inline' : 'horizontal'}
                  selectedKeys={[secaoAtiva]}
                  items={itensMenu}
                  onClick={selecionarSecao}
                />
              </Card>
            </Col>
            <Col xs={24} lg={18} className="account-content">
              {secaoAtiva === 'dados' && (
                <DadosPessoais
                  uid={firebaseUser.uid}
                  usuario={usuario}
                  onSave={setUsuario}
                />
              )}
              {secaoAtiva === 'enderecos' && (
                <MeusEnderecos
                  uid={firebaseUser.uid}
                  enderecos={enderecos}
                  onChange={setEnderecos}
                />
              )}
              {secaoAtiva === 'pedidos' && (
                <MeusPedidos pedidos={pedidos} enderecos={enderecos} />
              )}
            </Col>
          </Row>
        </div>
      </main>
    </>
  );
}
