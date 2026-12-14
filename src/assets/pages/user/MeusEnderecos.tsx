import {
  DeleteOutlined,
  EditOutlined,
  EnvironmentOutlined,
  HomeOutlined,
  PlusOutlined,
  StarOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Checkbox,
  Col,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Spin,
  Tag,
  Typography,
} from 'antd';
import type { InputRef } from 'antd/es/input';
import { useEffect, useRef, useState } from 'react';
import {
  excluirEndereco as excluirEnderecoRemoto,
  listarEnderecos,
  salvarEndereco,
} from './userProfileService';
import type { Endereco } from './types';

const { Text } = Typography;

type EnderecoFormValues = Omit<Endereco, 'id'>;

interface MeusEnderecosProps {
  uid: string;
  enderecos: Endereco[];
  onChange: (enderecos: Endereco[]) => void;
}

interface ViaCepResponse {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  complemento: string;
}

function formatarCep(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

function parseViaCep(data: unknown): ViaCepResponse | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }

  const record = data as Record<string, unknown>;
  if (
    record.erro === true ||
    typeof record.logradouro !== 'string' ||
    typeof record.bairro !== 'string' ||
    typeof record.localidade !== 'string' ||
    typeof record.uf !== 'string' ||
    typeof record.complemento !== 'string'
  ) {
    return null;
  }

  return {
    logradouro: record.logradouro,
    bairro: record.bairro,
    localidade: record.localidade,
    uf: record.uf,
    complemento: record.complemento,
  };
}

export default function MeusEnderecos({
  uid,
  enderecos,
  onChange,
}: MeusEnderecosProps) {
  const [form] = Form.useForm<EnderecoFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [operandoId, setOperandoId] = useState<string | null>(null);
  const numeroRef = useRef<InputRef | null>(null);
  const requestCepRef = useRef<{
    cep: string;
    controller: AbortController;
  } | null>(null);
  const ultimoCepEncontradoRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      requestCepRef.current?.controller.abort();
    },
    [],
  );

  const buscarCep = async (value: string) => {
    const cep = value.replace(/\D/g, '');
    if (cep.length !== 8) {
      return;
    }
    if (
      requestCepRef.current?.cep === cep ||
      ultimoCepEncontradoRef.current === cep
    ) {
      return;
    }

    requestCepRef.current?.controller.abort();
    const controller = new AbortController();
    requestCepRef.current = { cep, controller };
    setBuscandoCep(true);

    try {
      const response = await fetch(
        `https://viacep.com.br/ws/${cep}/json/`,
        { signal: controller.signal },
      );
      if (!response.ok) {
        throw new Error('Não foi possível consultar o CEP.');
      }

      const data = parseViaCep(await response.json());
      if (!data) {
        messageApi.error('CEP não encontrado. Confira os números digitados.');
        return;
      }

      form.setFieldsValue({
        logradouro: data.logradouro,
        bairro: data.bairro,
        cidade: data.localidade,
        uf: data.uf,
        ...(data.complemento ? { complemento: data.complemento } : {}),
      });
      ultimoCepEncontradoRef.current = cep;
      window.requestAnimationFrame(() => numeroRef.current?.focus());
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        messageApi.error(
          error instanceof Error
            ? error.message
            : 'Não foi possível consultar o CEP. Tente novamente.',
        );
      }
    } finally {
      if (requestCepRef.current?.controller === controller) {
        requestCepRef.current = null;
        setBuscandoCep(false);
      }
    }
  };

  const atualizarCep = (value: string) => {
    const cep = formatarCep(value);
    const digits = cep.replace(/\D/g, '');
    form.setFieldValue('cep', cep);

    if (requestCepRef.current && requestCepRef.current.cep !== digits) {
      requestCepRef.current.controller.abort();
      requestCepRef.current = null;
      setBuscandoCep(false);
    }
    if (ultimoCepEncontradoRef.current !== digits) {
      ultimoCepEncontradoRef.current = null;
    }
    if (digits.length === 8) {
      void buscarCep(digits);
    }
  };

  const abrirNovo = () => {
    ultimoCepEncontradoRef.current = null;
    setEditandoId(null);
    form.resetFields();
    form.setFieldsValue({
      apelido: '',
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      uf: '',
      principal: enderecos.length === 0,
    });
    setModalAberto(true);
  };

  const abrirEdicao = (endereco: Endereco) => {
    ultimoCepEncontradoRef.current = null;
    setEditandoId(endereco.id);
    form.setFieldsValue({
      apelido: endereco.apelido,
      cep: endereco.cep,
      logradouro: endereco.logradouro,
      numero: endereco.numero,
      complemento: endereco.complemento,
      bairro: endereco.bairro,
      cidade: endereco.cidade,
      uf: endereco.uf,
      principal: endereco.principal,
    });
    setModalAberto(true);
  };

  const fecharModal = () => {
    requestCepRef.current?.controller.abort();
    requestCepRef.current = null;
    ultimoCepEncontradoRef.current = null;
    setBuscandoCep(false);
    setModalAberto(false);
    form.resetFields();
  };

  const salvar = async (values: EnderecoFormValues) => {
    setSalvando(true);
    try {
      await salvarEndereco(uid, {
        ...(editandoId ? { id: editandoId } : {}),
        ...values,
        cep: formatarCep(values.cep),
        uf: values.uf.toUpperCase(),
      });
      onChange(await listarEnderecos(uid));
      messageApi.success(
        editandoId ? 'Endereço atualizado.' : 'Endereço adicionado.',
      );
      fecharModal();
    } catch (error) {
      messageApi.error(
        error instanceof Error
          ? `Não foi possível salvar o endereço: ${error.message}`
          : 'Não foi possível salvar o endereço. Tente novamente.',
      );
    } finally {
      setSalvando(false);
    }
  };

  const definirPrincipal = async (endereco: Endereco) => {
    setOperandoId(endereco.id);
    try {
      await salvarEndereco(uid, { ...endereco, principal: true });
      onChange(await listarEnderecos(uid));
      messageApi.success('Endereço principal atualizado.');
    } catch (error) {
      messageApi.error(
        error instanceof Error
          ? `Não foi possível definir o endereço principal: ${error.message}`
          : 'Não foi possível definir o endereço principal. Tente novamente.',
      );
    } finally {
      setOperandoId(null);
    }
  };

  const excluir = async (id: string) => {
    setOperandoId(id);
    try {
      await excluirEnderecoRemoto(uid, id);
      onChange(await listarEnderecos(uid));
      messageApi.success('Endereço excluído.');
    } catch (error) {
      messageApi.error(
        error instanceof Error
          ? `Não foi possível excluir o endereço: ${error.message}`
          : 'Não foi possível excluir o endereço. Tente novamente.',
      );
    } finally {
      setOperandoId(null);
    }
  };

  return (
    <>
      {contextHolder}
      <Card className="account-section-card">
        <div className="account-section-heading">
          <div>
            <h2>Meus endereços</h2>
            <p>Gerencie seus locais de entrega.</p>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={abrirNovo}
          >
            Adicionar endereço
          </Button>
        </div>

        {enderecos.length === 0 ? (
          <Empty
            description="Você ainda não cadastrou nenhum endereço."
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={abrirNovo}>
              Adicionar endereço
            </Button>
          </Empty>
        ) : (
          <Row gutter={[16, 16]}>
            {enderecos.map((endereco) => (
              <Col key={endereco.id} xs={24} md={12}>
                <Card
                  className={`account-address-card${endereco.principal ? ' is-primary' : ''}`}
                  title={
                    <span>
                      <HomeOutlined style={{ marginRight: 8 }} />
                      {endereco.apelido}
                    </span>
                  }
                  extra={
                    endereco.principal ? (
                      <Tag color="purple">Principal</Tag>
                    ) : null
                  }
                >
                  <div className="account-address-lines">
                    <Text strong>
                      {endereco.logradouro}, {endereco.numero}
                    </Text>
                    {endereco.complemento && (
                      <>
                        <br />
                        {endereco.complemento}
                      </>
                    )}
                    <br />
                    {endereco.bairro}, {endereco.cidade} - {endereco.uf}
                    <br />
                    CEP: {endereco.cep}
                  </div>
                  <div className="account-form-actions">
                    {!endereco.principal && (
                      <Button
                        type="link"
                        icon={<StarOutlined />}
                        loading={operandoId === endereco.id}
                        onClick={() => void definirPrincipal(endereco)}
                      >
                        Definir principal
                      </Button>
                    )}
                    <Button
                      icon={<EditOutlined />}
                      aria-label={`Editar endereço ${endereco.apelido}`}
                      onClick={() => abrirEdicao(endereco)}
                    />
                    <Popconfirm
                      title="Excluir endereço?"
                      description="Essa ação não pode ser desfeita."
                      okText="Excluir"
                      cancelText="Cancelar"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => excluir(endereco.id)}
                    >
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        loading={operandoId === endereco.id}
                        aria-label={`Excluir endereço ${endereco.apelido}`}
                      />
                    </Popconfirm>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Card>

      <Modal
        title={editandoId ? 'Editar endereço' : 'Adicionar endereço'}
        open={modalAberto}
        onCancel={fecharModal}
        footer={null}
        forceRender
        width={720}
      >
        <Form<EnderecoFormValues>
          form={form}
          layout="vertical"
          onFinish={salvar}
          requiredMark="optional"
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Apelido"
                name="apelido"
                rules={[
                  { required: true, message: 'Informe um apelido para o endereço.' },
                ]}
              >
                <Input placeholder="Ex.: Casa, Trabalho" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="CEP"
                name="cep"
                rules={[
                  { required: true, message: 'Informe o CEP.' },
                  {
                    validator: async (_, value: string | undefined) => {
                      if (value?.replace(/\D/g, '').length === 8) {
                        return;
                      }
                      throw new Error('Digite um CEP válido com 8 números.');
                    },
                  },
                ]}
              >
                <Input
                  maxLength={9}
                  inputMode="numeric"
                  placeholder="00000-000"
                  suffix={
                    buscandoCep ? (
                      <Spin size="small" />
                    ) : (
                      <EnvironmentOutlined />
                    )
                  }
                  onChange={(event) => atualizarCep(event.target.value)}
                  onBlur={(event) => void buscarCep(event.target.value)}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={16}>
              <Form.Item
                label="Logradouro"
                name="logradouro"
                rules={[
                  { required: true, message: 'Informe o logradouro.' },
                ]}
              >
                <Input placeholder="Rua, avenida..." />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                label="Número"
                name="numero"
                rules={[
                  { required: true, message: 'Informe o número.' },
                ]}
              >
                <Input ref={numeroRef} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label="Complemento" name="complemento">
                <Input placeholder="Apartamento, bloco..." />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Bairro"
                name="bairro"
                rules={[{ required: true, message: 'Informe o bairro.' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} sm={16}>
              <Form.Item
                label="Cidade"
                name="cidade"
                rules={[{ required: true, message: 'Informe a cidade.' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                label="Estado (UF)"
                name="uf"
                rules={[
                  { required: true, message: 'Informe a UF.' },
                  {
                    pattern: /^[A-Za-z]{2}$/,
                    message: 'Informe a sigla com 2 letras.',
                  },
                ]}
              >
                <Input maxLength={2} style={{ textTransform: 'uppercase' }} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="principal"
                valuePropName="checked"
                style={{ marginBottom: 8 }}
              >
                <Checkbox>Definir como endereço principal</Checkbox>
              </Form.Item>
            </Col>
          </Row>
          <div className="account-form-actions">
            <Button onClick={fecharModal}>Cancelar</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={salvando}
              icon={<EnvironmentOutlined />}
            >
              Salvar endereço
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
}
