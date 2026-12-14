import {
  CalendarOutlined,
  CreditCardOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  GiftOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Modal,
  Radio,
  Row,
  Space,
  Steps,
  Tag,
  Typography,
} from 'antd';
import type { RadioChangeEvent } from 'antd';
import { useMemo, useState } from 'react';
import type { Endereco, Pedido, StatusPedido } from './types';

const { Text } = Typography;

type FiltroPedido = 'Todos' | StatusPedido;

interface MeusPedidosProps {
  pedidos: Pedido[];
  enderecos: Endereco[];
}

function formatarData(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Data não disponível';
  }
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(date);
}

function formatarMoeda(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function corStatus(status: StatusPedido) {
  switch (status) {
    case 'Em andamento':
      return 'processing';
    case 'Entregue':
      return 'success';
    case 'Cancelado':
      return 'error';
  }
}

function indiceRastreio(status: StatusPedido) {
  switch (status) {
    case 'Em andamento':
      return 2;
    case 'Entregue':
      return 4;
    case 'Cancelado':
      return 1;
  }
}

export default function MeusPedidos({
  pedidos,
  enderecos,
}: MeusPedidosProps) {
  const [filtro, setFiltro] = useState<FiltroPedido>('Todos');
  const [busca, setBusca] = useState('');
  const [pedidoSelecionado, setPedidoSelecionado] = useState<Pedido | null>(
    null,
  );

  const pedidosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');
    return pedidos.filter((pedido) => {
      const correspondeAoStatus =
        filtro === 'Todos' || pedido.status === filtro;
      const correspondeAoTermo =
        !termo ||
        pedido.numero.toLocaleLowerCase('pt-BR').includes(termo) ||
        pedido.itens.some((item) =>
          item.nome.toLocaleLowerCase('pt-BR').includes(termo),
        );
      return correspondeAoStatus && correspondeAoTermo;
    });
  }, [busca, filtro, pedidos]);

  const enderecoDoPedido =
    pedidoSelecionado &&
    enderecos.find(
      (endereco) =>
        pedidoSelecionado.enderecoEntrega.includes(endereco.cep) ||
        pedidoSelecionado.enderecoEntrega.includes(endereco.logradouro),
    );

  const onFiltroChange = (event: RadioChangeEvent) => {
    setFiltro(event.target.value as FiltroPedido);
  };

  return (
    <Card className="account-section-card">
      <div className="account-section-heading">
        <div>
          <h2>Meus pedidos</h2>
          <p>Acompanhe suas compras e consulte o histórico.</p>
        </div>
      </div>

      <div className="account-order-filters">
        <Radio.Group
          value={filtro}
          onChange={onFiltroChange}
          optionType="button"
          buttonStyle="solid"
          options={['Todos', 'Em andamento', 'Entregue', 'Cancelado']}
        />
        <Input.Search
          allowClear
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Buscar pedido ou produto"
          style={{ maxWidth: 320 }}
        />
      </div>

      {pedidosFiltrados.length === 0 ? (
        <Empty
          description={
            pedidos.length === 0
              ? 'Você ainda não tem pedidos.'
              : 'Nenhum pedido corresponde à sua busca.'
          }
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      ) : (
        <div className="account-orders-list">
          {pedidosFiltrados.map((pedido) => (
            <Card
              className="account-order-card"
              key={pedido.id}
              style={{ width: '100%' }}
            >
                <div className="account-order-header">
                  <Space size={18} wrap>
                    <span>
                      <Text type="secondary">Pedido</Text>
                      <br />
                      <Text strong>{pedido.numero}</Text>
                    </span>
                    <span>
                      <Text type="secondary">
                        <CalendarOutlined /> Data
                      </Text>
                      <br />
                      <Text>{formatarData(pedido.data)}</Text>
                    </span>
                  </Space>
                  <Tag color={corStatus(pedido.status)}>{pedido.status}</Tag>
                </div>

                <div className="account-order-items">
                  {pedido.itens.map((item) => (
                    <div className="account-order-item" key={item.id}>
                      <Avatar
                        className="account-product-thumb"
                        shape="square"
                        size={48}
                        src={item.imagem}
                        alt={item.nome}
                        icon={<GiftOutlined />}
                      />
                      <div>
                        <Text strong>{item.nome}</Text>
                        <br />
                        <Text type="secondary">
                          Quantidade: {item.quantidade} ·{' '}
                          {formatarMoeda(item.precoUnitario)}
                        </Text>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="account-order-footer">
                  <span>
                    <Text type="secondary">Total do pedido</Text>
                    <br />
                    <Text strong>{formatarMoeda(pedido.total)}</Text>
                  </span>
                  <Button
                    icon={<EyeOutlined />}
                    onClick={() => setPedidoSelecionado(pedido)}
                  >
                    Ver detalhes
                  </Button>
                </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        className="account-order-modal"
        title={
          pedidoSelecionado
            ? `Detalhes do pedido ${pedidoSelecionado.numero}`
            : 'Detalhes do pedido'
        }
        open={pedidoSelecionado !== null}
        onCancel={() => setPedidoSelecionado(null)}
        footer={
          <Button type="primary" onClick={() => setPedidoSelecionado(null)}>
            Fechar
          </Button>
        }
        width={760}
      >
        {pedidoSelecionado && (
          <>
            <Space>
              <Text type="secondary">
                Pedido feito em {formatarData(pedidoSelecionado.data)}
              </Text>
              <Tag color={corStatus(pedidoSelecionado.status)}>
                {pedidoSelecionado.status}
              </Tag>
            </Space>
            <Steps
              current={indiceRastreio(pedidoSelecionado.status)}
              status={pedidoSelecionado.status === 'Cancelado' ? 'error' : 'process'}
              responsive
              items={[
                { title: 'Pedido recebido' },
                { title: 'Pagamento aprovado' },
                { title: 'Em preparação' },
                { title: 'A caminho' },
                { title: 'Entregue' },
              ]}
            />
            <Row gutter={[16, 16]}>
              <Col xs={24} md={12}>
                <div className="account-detail-block">
                  <h3>
                    <EnvironmentOutlined /> Endereço de entrega
                  </h3>
                  <Text>
                    {enderecoDoPedido
                      ? `${enderecoDoPedido.logradouro}, ${enderecoDoPedido.numero}${enderecoDoPedido.complemento ? `, ${enderecoDoPedido.complemento}` : ''} — ${enderecoDoPedido.bairro}, ${enderecoDoPedido.cidade}/${enderecoDoPedido.uf}, ${enderecoDoPedido.cep}`
                      : pedidoSelecionado.enderecoEntrega}
                  </Text>
                </div>
              </Col>
              <Col xs={24} md={12}>
                <div className="account-detail-block">
                  <h3>
                    <CreditCardOutlined /> Forma de pagamento
                  </h3>
                  <Text>{pedidoSelecionado.formaPagamento}</Text>
                </div>
              </Col>
            </Row>
            <div style={{ marginTop: 22 }}>
              <Text strong>Itens do pedido</Text>
              {pedidoSelecionado.itens.map((item) => (
                <div className="account-order-item" key={item.id}>
                  <Avatar
                    className="account-product-thumb"
                    shape="square"
                    icon={<GiftOutlined />}
                    src={item.imagem}
                    alt={item.nome}
                  />
                  <div style={{ flex: 1 }}>
                    <Text>{item.nome}</Text>
                    <br />
                    <Text type="secondary">Quantidade: {item.quantidade}</Text>
                  </div>
                  <Text strong>
                    {formatarMoeda(item.precoUnitario * item.quantidade)}
                  </Text>
                </div>
              ))}
              <Row justify="end">
                <Col>
                  <Text strong>Total: {formatarMoeda(pedidoSelecionado.total)}</Text>
                </Col>
              </Row>
            </div>
          </>
        )}
      </Modal>
    </Card>
  );
}
