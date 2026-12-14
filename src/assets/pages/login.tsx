import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  LockOutlined,
  MailOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Alert, Button, Form, Input, Typography, type AlertProps } from 'antd';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import { auth } from '../../firebaseAuth';
import './login.css';

interface CadastroFields {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
}

interface Aviso {
  type: AlertProps['type'];
  message: string;
}

function mensagemDeErro(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return 'Não foi possível criar sua conta. Tente novamente.';
  }

  switch (error.code) {
    case 'auth/email-already-in-use':
      return 'Este e-mail já está cadastrado. Tente entrar com sua conta.';
    case 'auth/invalid-email':
      return 'Digite um endereço de e-mail válido.';
    case 'auth/weak-password':
      return 'A senha é muito fraca. Use pelo menos 6 caracteres.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet. Verifique sua rede e tente novamente.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'O cadastro por e-mail ainda não está ativado no Firebase.';
    case 'auth/unauthorized-domain':
      return 'Este domínio não está autorizado no Firebase. Adicione localhost e o domínio publicado em Authentication > Settings > Authorized domains.';
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      return 'A chave de API do Firebase é inválida. Confira se a configuração pertence ao projeto correto.';
    case 'auth/configuration-not-found':
      return 'Não foi possível encontrar a configuração de autenticação deste projeto Firebase.';
    default:
      return `Não foi possível criar sua conta (erro do Firebase: ${error.code}).`;
  }
}

export default function Cadastro() {
  const [form] = Form.useForm<CadastroFields>();
  const [carregando, setCarregando] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const criarConta = async ({ nome, email, senha }: CadastroFields) => {
    setCarregando(true);
    setAviso(null);

    let usuario;
    try {
      const credencial = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        senha,
      );
      usuario = credencial.user;
    } catch (error) {
      setAviso({ type: 'error', message: mensagemDeErro(error) });
      setCarregando(false);
      return;
    }

    try {
      await updateProfile(usuario, { displayName: nome.trim() });
      setAviso({
        type: 'success',
        message: 'Cadastro concluído! Sua conta já está conectada.',
      });
    } catch {
      setAviso({
        type: 'warning',
        message:
          'Sua conta foi criada, mas não foi possível salvar seu nome. Você já pode usar o cadastro.',
      });
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="signup-page">
      <section className="signup-card" aria-labelledby="signup-title">
        <Link className="signup-back-link" to="/">
          <ArrowLeftOutlined /> Voltar para o início
        </Link>

        <div className="signup-heading">
          <span className="signup-icon" aria-hidden="true">
            <UserOutlined />
          </span>
          <Typography.Text className="signup-eyebrow">
            MOLDARIUM 3D
          </Typography.Text>
          <Typography.Title id="signup-title" level={1}>
            Crie sua conta
          </Typography.Title>
          <Typography.Paragraph>
            Cadastre-se para acompanhar suas ideias e projetos.
          </Typography.Paragraph>
        </div>

        {aviso && (
          <Alert
            className="signup-alert"
            type={aviso.type}
            showIcon
            icon={aviso.type === 'success' ? <CheckCircleOutlined /> : undefined}
            title={aviso.message}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={criarConta}
        >
          <Form.Item
            label="Nome"
            name="nome"
            rules={[
              { required: true, whitespace: true, message: 'Informe seu nome.' },
            ]}
          >
            <Input
              autoComplete="name"
              prefix={<UserOutlined />}
              placeholder="Seu nome"
              size="large"
            />
          </Form.Item>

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
            rules={[
              { required: true, message: 'Crie uma senha.' },
              {
                min: 6,
                message: 'A senha precisa ter pelo menos 6 caracteres.',
              },
            ]}
          >
            <Input.Password
              autoComplete="new-password"
              prefix={<LockOutlined />}
              placeholder="Mínimo de 6 caracteres"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Confirme sua senha"
            name="confirmarSenha"
            dependencies={['senha']}
            rules={[
              { required: true, message: 'Confirme sua senha.' },
              ({ getFieldValue }) => ({
                validator(_, value: string | undefined) {
                  if (!value || getFieldValue('senha') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('As senhas não coincidem.'));
                },
              }),
            ]}
          >
            <Input.Password
              autoComplete="new-password"
              prefix={<LockOutlined />}
              placeholder="Digite a senha novamente"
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
            Criar conta
          </Button>
        </Form>
        <p className="signup-switch">
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </p>
      </section>
    </main>
  );
}
