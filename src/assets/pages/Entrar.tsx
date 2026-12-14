import {
  ArrowLeftOutlined,
  LockOutlined,
  LoginOutlined,
  MailOutlined,
} from '@ant-design/icons';
import { Alert, Button, Form, Input, Typography, type AlertProps } from 'antd';
import { FirebaseError } from 'firebase/app';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../App.css';
import { auth } from '../../firebaseAuth';
import './login.css';

interface LoginFields {
  email: string;
  senha: string;
}

interface Aviso {
  type: AlertProps['type'];
  message: string;
}

function mensagemDeErro(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return 'Não foi possível entrar. Tente novamente.';
  }

  switch (error.code) {
    case 'auth/invalid-email':
      return 'Digite um endereço de e-mail válido.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos.';
    case 'auth/user-disabled':
      return 'Esta conta está desativada. Entre em contato com o suporte.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet. Verifique sua rede e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'O login por e-mail ainda não está ativado no Firebase.';
    case 'auth/unauthorized-domain':
      return 'Este domínio não está autorizado no Firebase. Adicione-o em Authentication > Settings > Authorized domains.';
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      return 'A chave de API do Firebase é inválida. Confira a configuração do projeto.';
    default:
      return `Não foi possível entrar (erro do Firebase: ${error.code}).`;
  }
}

export default function Entrar() {
  const navigate = useNavigate();
  const [carregando, setCarregando] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const entrar = async ({ email, senha }: LoginFields) => {
    setCarregando(true);
    setAviso(null);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), senha);
      navigate('/', { replace: true });
    } catch (error) {
      setAviso({ type: 'error', message: mensagemDeErro(error) });
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="signup-page">
      <section className="signup-card" aria-labelledby="login-title">
        <Link className="signup-back-link" to="/">
          <ArrowLeftOutlined /> Voltar para o início
        </Link>

        <div className="signup-heading">
          <span className="signup-icon" aria-hidden="true">
            <LoginOutlined />
          </span>
          <Typography.Text className="signup-eyebrow">
            MOLDARIUM 3D
          </Typography.Text>
          <Typography.Title id="login-title" level={1}>
            Entre na sua conta
          </Typography.Title>
          <Typography.Paragraph>
            Acesse sua conta para continuar.
          </Typography.Paragraph>
        </div>

        {aviso && (
          <Alert
            className="signup-alert"
            type={aviso.type}
            showIcon
            title={aviso.message}
          />
        )}

        <Form
          layout="vertical"
          requiredMark={false}
          onFinish={entrar}
        >
          <Form.Item
            label="E-mail"
            name="email"
            rules={[
              { required: true, message: 'Informe seu e-mail.' },
              { type: 'email', message: 'Digite um e-mail válido.' },
            ]}
          >
            <Input
              autoComplete="email"
              prefix={<MailOutlined />}
              placeholder="voce@exemplo.com"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Senha"
            name="senha"
            rules={[{ required: true, message: 'Informe sua senha.' }]}
          >
            <Input.Password
              autoComplete="current-password"
              prefix={<LockOutlined />}
              placeholder="Sua senha"
              size="large"
            />
          </Form.Item>

          <Button
            className="signup-submit"
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={carregando}
          >
            Entrar
          </Button>
        </Form>

        <p className="signup-switch">
          Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
        </p>
      </section>
    </main>
  );
}
