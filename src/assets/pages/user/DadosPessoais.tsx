import {
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Form,
  Input,
  message,
  Row,
  Select,
  Space,
  Typography,
} from 'antd';
import { EditOutlined, SaveOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { useEffect, useState } from 'react';
import { salvarDadosUsuario } from './userProfileService';
import type { SexoBiologico, Usuario } from './types';

const { Text } = Typography;

type PronomeOption =
  | 'Senhor'
  | 'Senhora'
  | 'Srta.'
  | 'Prefiro não informar'
  | 'Personalizado';

interface DadosFormValues {
  nomeCompleto: string;
  email: string;
  telefone: string;
  cpf: string;
  dataNascimento: Dayjs | null;
  sexoBiologico: SexoBiologico;
  pronome: PronomeOption;
  pronomePersonalizado?: string;
}

interface DadosPessoaisProps {
  uid: string;
  usuario: Usuario;
  onSave: (usuario: Usuario) => void;
}

function formatarCpf(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function cpfValido(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  const calcularDigito = (length: number) => {
    const soma = digits
      .slice(0, length)
      .split('')
      .reduce(
        (total, digit, index) => total + Number(digit) * (length + 1 - index),
        0,
      );
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return (
    calcularDigito(9) === Number(digits[9]) &&
    calcularDigito(10) === Number(digits[10])
  );
}

function toFormValues(usuario: Usuario): DadosFormValues {
  const opcoes: PronomeOption[] = [
    'Senhor',
    'Senhora',
    'Srta.',
    'Prefiro não informar',
  ];
  const pronome = opcoes.find((opcao) => opcao === usuario.pronome) ?? 'Personalizado';

  return {
    nomeCompleto: usuario.nomeCompleto,
    email: usuario.email,
    telefone: usuario.telefone,
    cpf: usuario.cpf,
    dataNascimento: usuario.dataNascimento
      ? dayjs(usuario.dataNascimento)
      : null,
    sexoBiologico: usuario.sexoBiologico,
    pronome,
    pronomePersonalizado:
      pronome === 'Personalizado' ? usuario.pronome : undefined,
  };
}

export default function DadosPessoais({
  uid,
  usuario,
  onSave,
}: DadosPessoaisProps) {
  const [form] = Form.useForm<DadosFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    form.setFieldsValue(toFormValues(usuario));
  }, [form, usuario]);

  const salvar = async (values: DadosFormValues) => {
    setSalvando(true);
    try {
      if (!values.dataNascimento) {
        throw new Error('Informe sua data de nascimento.');
      }

      const atualizado: Usuario = {
        ...usuario,
        nomeCompleto: values.nomeCompleto.trim(),
        email: values.email.trim(),
        telefone: values.telefone.trim(),
        cpf: formatarCpf(values.cpf),
        dataNascimento: values.dataNascimento.format('YYYY-MM-DD'),
        sexoBiologico: values.sexoBiologico,
        pronome:
          values.pronome === 'Personalizado'
            ? values.pronomePersonalizado?.trim() || 'Personalizado'
            : values.pronome,
      };
      const { id, ...dados } = atualizado;
      if (id !== uid) {
        throw new Error('A sessão mudou. Atualize a página e tente novamente.');
      }
      await salvarDadosUsuario(uid, dados);
      onSave(atualizado);
      setEditando(false);
      messageApi.success('Seus dados foram atualizados.');
    } catch (error) {
      messageApi.error(
        error instanceof Error
          ? `Não foi possível salvar seus dados: ${error.message}`
          : 'Não foi possível salvar seus dados. Tente novamente.',
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      {contextHolder}
      <Card className="account-section-card">
        <div className="account-section-heading">
          <div>
            <h2>Dados pessoais</h2>
            <p>Consulte e mantenha suas informações atualizadas.</p>
          </div>
          {!editando && (
            <Button
              icon={<EditOutlined />}
              onClick={() => setEditando(true)}
            >
              Editar dados
            </Button>
          )}
        </div>

        <Form<DadosFormValues>
          form={form}
          layout="vertical"
          onFinish={salvar}
          requiredMark="optional"
          style={{ display: editando ? undefined : 'none' }}
        >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Nome completo"
                  name="nomeCompleto"
                  rules={[
                    { required: true, message: 'Informe seu nome completo.' },
                    { min: 3, message: 'Digite seu nome completo.' },
                  ]}
                >
                  <Input autoComplete="name" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="E-mail"
                  name="email"
                  rules={[
                    { required: true, message: 'Informe seu e-mail.' },
                    { type: 'email', message: 'Digite um e-mail válido.' },
                  ]}
                >
                  <Input autoComplete="email" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Telefone / WhatsApp"
                  name="telefone"
                  rules={[
                    { required: true, message: 'Informe seu telefone.' },
                    {
                      pattern: /^[\d\s()+-]{10,20}$/,
                      message: 'Digite um telefone válido.',
                    },
                  ]}
                >
                  <Input autoComplete="tel" placeholder="(85) 99999-9999" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="CPF"
                  name="cpf"
                  rules={[
                    { required: true, message: 'Informe seu CPF.' },
                    {
                      validator: async (_, value: string | undefined) => {
                        if (!value || cpfValido(value)) {
                          return;
                        }
                        throw new Error('Digite um CPF válido.');
                      },
                    },
                  ]}
                >
                  <Input
                    maxLength={14}
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    onChange={(event) => {
                      form.setFieldValue(
                        'cpf',
                        formatarCpf(event.target.value),
                      );
                    }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Data de nascimento"
                  name="dataNascimento"
                  rules={[
                    {
                      required: true,
                      message: 'Informe sua data de nascimento.',
                    },
                  ]}
                >
                  <DatePicker
                    format="DD/MM/YYYY"
                    placeholder="DD/MM/AAAA"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Sexo biológico"
                  name="sexoBiologico"
                  rules={[
                    {
                      required: true,
                      message: 'Selecione uma opção.',
                    },
                  ]}
                >
                  <Select
                    options={[
                      { value: 'Feminino', label: 'Feminino' },
                      { value: 'Masculino', label: 'Masculino' },
                      {
                        value: 'Prefiro não informar',
                        label: 'Prefiro não informar',
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Pronome / forma de tratamento"
                  name="pronome"
                  rules={[
                    {
                      required: true,
                      message: 'Selecione uma opção.',
                    },
                  ]}
                >
                  <Select<PronomeOption>
                    options={[
                      { value: 'Senhor', label: 'Senhor' },
                      { value: 'Senhora', label: 'Senhora' },
                      { value: 'Srta.', label: 'Srta.' },
                      {
                        value: 'Prefiro não informar',
                        label: 'Prefiro não informar',
                      },
                      { value: 'Personalizado', label: 'Personalizado' },
                    ]}
                  />
                </Form.Item>
                <Form.Item
                  noStyle
                  shouldUpdate={(previous, current) =>
                    previous.pronome !== current.pronome
                  }
                >
                  {({ getFieldValue }) =>
                    getFieldValue('pronome') === 'Personalizado' ? (
                      <Form.Item
                        label="Como prefere ser chamado(a)"
                        name="pronomePersonalizado"
                        rules={[
                          {
                            required: true,
                            message: 'Informe como prefere ser chamado(a).',
                          },
                        ]}
                      >
                        <Input placeholder="Ex.: Marina" />
                      </Form.Item>
                    ) : null
                  }
                </Form.Item>
              </Col>
            </Row>
            <div className="account-form-actions">
              <Button
                onClick={() => {
                  form.setFieldsValue(toFormValues(usuario));
                  setEditando(false);
                }}
              >
                Cancelar
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={salvando}
              >
                Salvar alterações
              </Button>
            </div>
        </Form>
        {!editando && (
          <Descriptions
            column={{ xs: 1, sm: 2 }}
            bordered
            size="small"
            items={[
              {
                key: 'nome',
                label: 'Nome completo',
                children: usuario.nomeCompleto,
              },
              { key: 'email', label: 'E-mail', children: usuario.email },
              {
                key: 'telefone',
                label: 'Telefone / WhatsApp',
                children: usuario.telefone,
              },
              { key: 'cpf', label: 'CPF', children: usuario.cpf },
              {
                key: 'nascimento',
                label: 'Data de nascimento',
                children: usuario.dataNascimento
                  ? dayjs(usuario.dataNascimento).format('DD/MM/YYYY')
                  : 'Não informado',
              },
              {
                key: 'sexo',
                label: 'Sexo biológico',
                children: usuario.sexoBiologico,
              },
              {
                key: 'pronome',
                label: 'Forma de tratamento',
                children: usuario.pronome,
              },
            ]}
          />
        )}
        {!editando && (
          <Space style={{ marginTop: 16 }}>
            <Text type="secondary">
              Seus dados são usados para personalizar sua experiência.
            </Text>
          </Space>
        )}
      </Card>
    </>
  );
}
