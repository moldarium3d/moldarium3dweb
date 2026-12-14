export type SexoBiologico =
  | 'Feminino'
  | 'Masculino'
  | 'Prefiro não informar';

export type StatusPedido = 'Em andamento' | 'Entregue' | 'Cancelado';

export interface Endereco {
  id: string;
  apelido: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  principal: boolean;
}

export interface Usuario {
  id: string;
  nomeCompleto: string;
  email: string;
  fotoDataUrl?: string;
  telefone: string;
  cpf: string;
  dataNascimento: string;
  sexoBiologico: SexoBiologico;
  pronome: string;
}

export interface ItemPedido {
  id: string;
  nome: string;
  quantidade: number;
  precoUnitario: number;
  imagem?: string;
}

export interface Pedido {
  id: string;
  numero: string;
  data: string;
  status: StatusPedido;
  itens: ItemPedido[];
  total: number;
  enderecoEntrega: string;
  formaPagamento: string;
}
