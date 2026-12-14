import { auth } from '../../../firebaseAuth';
import { db } from '../../../firebaseFirestore';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { Endereco, Pedido, SexoBiologico, Usuario } from './types';

export type DadosUsuario = Omit<Usuario, 'id'>;
export type EnderecoParaSalvar = Omit<Endereco, 'id'> & { id?: string };

const MAX_FOTO_PERFIL_DATA_URL_LENGTH = 350_000;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function stringValue(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function numberValue(value: unknown, field: string, pedidoId: string) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`O pedido ${pedidoId} tem o campo "${field}" inválido.`);
  }
  return value;
}

function dataIso(value: unknown, field: string) {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  throw new Error(`O campo de data "${field}" está ausente ou inválido.`);
}

function dataNascimentoValue(value: unknown) {
  if (value === undefined || value === '') {
    return '';
  }
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : value.toISOString();
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? '' : new Date(parsed).toISOString();
  }
  return '';
}

function sexoBiologico(value: unknown): SexoBiologico {
  if (
    value === 'Feminino' ||
    value === 'Masculino' ||
    value === 'Prefiro não informar'
  ) {
    return value;
  }
  return 'Prefiro não informar';
}

function profileDefaults(uid: string): Usuario {
  const authUser = auth.currentUser;
  return {
    id: uid,
    nomeCompleto: authUser?.displayName ?? '',
    email: authUser?.email ?? '',
    telefone: '',
    cpf: '',
    dataNascimento: '',
    sexoBiologico: 'Prefiro não informar',
    pronome: '',
  };
}

function parseUsuario(uid: string, value: unknown): Usuario {
  const data = asRecord(value);
  if (!data) {
    throw new Error('Os dados do perfil no Firestore têm formato inválido.');
  }
  const defaults = profileDefaults(uid);

  return {
    id: uid,
    nomeCompleto: stringValue(data.nomeCompleto, defaults.nomeCompleto),
    email: stringValue(data.email, defaults.email),
    ...(typeof data.fotoDataUrl === 'string'
      ? { fotoDataUrl: data.fotoDataUrl }
      : {}),
    telefone: stringValue(data.telefone),
    cpf: stringValue(data.cpf),
    dataNascimento: dataNascimentoValue(data.dataNascimento),
    sexoBiologico: sexoBiologico(data.sexoBiologico),
    pronome: stringValue(data.pronome),
  };
}

function parseEndereco(id: string, value: unknown): Endereco {
  const data = asRecord(value);
  if (!data) {
    throw new Error(`O endereço ${id} tem formato inválido no Firestore.`);
  }

  return {
    id,
    apelido: stringValue(data.apelido),
    cep: stringValue(data.cep),
    logradouro: stringValue(data.logradouro),
    numero: stringValue(data.numero),
    complemento: stringValue(data.complemento),
    bairro: stringValue(data.bairro),
    cidade: stringValue(data.cidade),
    uf: stringValue(data.uf),
    principal: data.principal === true,
  };
}

function parseStatus(value: unknown, pedidoId: string): Pedido['status'] {
  if (value === 'Em andamento' || value === 'processing' || value === 'pending') {
    return 'Em andamento';
  }
  if (value === 'Entregue' || value === 'delivered') {
    return 'Entregue';
  }
  if (value === 'Cancelado' || value === 'cancelled' || value === 'canceled') {
    return 'Cancelado';
  }
  throw new Error(`O pedido ${pedidoId} tem um status desconhecido.`);
}

function enderecoPedido(value: unknown) {
  if (typeof value === 'string') {
    return value;
  }

  const data = asRecord(value);
  if (!data) {
    return 'Endereço de entrega não informado.';
  }

  const partes = [
    stringValue(data.logradouro ?? data.rua),
    stringValue(data.numero),
    stringValue(data.complemento),
    stringValue(data.bairro),
    [stringValue(data.cidade), stringValue(data.uf)].filter(Boolean).join('/'),
    stringValue(data.cep),
  ].filter(Boolean);

  return partes.length > 0
    ? partes.join(', ')
    : 'Endereço de entrega não informado.';
}

function parseItensPedido(value: unknown, pedidoId: string): Pedido['itens'] {
  if (!Array.isArray(value)) {
    throw new Error(`O pedido ${pedidoId} não contém uma lista de itens válida.`);
  }

  return value.map((item, index) => {
    const data = asRecord(item);
    if (!data) {
      throw new Error(
        `O item ${index + 1} do pedido ${pedidoId} tem formato inválido.`,
      );
    }

    const nome = stringValue(data.nome ?? data.nomeProduto);
    if (!nome) {
      throw new Error(
        `O item ${index + 1} do pedido ${pedidoId} não tem nome.`,
      );
    }

    return {
      id: stringValue(data.id, `${pedidoId}-item-${index + 1}`),
      nome,
      quantidade: numberValue(
        data.quantidade,
        'quantidade',
        pedidoId,
      ),
      precoUnitario: numberValue(
        data.precoUnitario ?? data.valorUnitario,
        'precoUnitario',
        pedidoId,
      ),
      imagem: stringValue(data.imagem ?? data.imagemUrl) || undefined,
    };
  });
}

function parsePedido(id: string, value: unknown): Pedido {
  const data = asRecord(value);
  if (!data) {
    throw new Error(`O pedido ${id} tem formato inválido no Firestore.`);
  }

  return {
    id,
    numero: stringValue(data.numero, id),
    data: dataIso(data.data, 'data'),
    status: parseStatus(data.status, id),
    itens: parseItensPedido(data.itens, id),
    total: numberValue(data.total, 'total', id),
    enderecoEntrega: enderecoPedido(data.enderecoEntrega),
    formaPagamento: stringValue(
      data.formaPagamento ?? data.metodoPagamento,
      'Não informado',
    ),
  };
}

function enderecoData(endereco: EnderecoParaSalvar) {
  return {
    apelido: endereco.apelido,
    cep: endereco.cep,
    logradouro: endereco.logradouro,
    numero: endereco.numero,
    complemento: endereco.complemento,
    bairro: endereco.bairro,
    cidade: endereco.cidade,
    uf: endereco.uf,
    principal: endereco.principal,
  };
}

export async function buscarDadosUsuario(uid: string): Promise<Usuario> {
  const userRef = doc(db, 'usuarios', uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    const defaults = profileDefaults(uid);
    await setDoc(
      userRef,
      {
        nomeCompleto: defaults.nomeCompleto,
        email: defaults.email,
        telefone: defaults.telefone,
        cpf: defaults.cpf,
        dataNascimento: defaults.dataNascimento,
        sexoBiologico: defaults.sexoBiologico,
        pronome: defaults.pronome,
        criadoEm: serverTimestamp(),
        atualizadoEm: serverTimestamp(),
      },
      { merge: true },
    );
    return defaults;
  }

  return parseUsuario(uid, snapshot.data());
}

export async function salvarDadosUsuario(
  uid: string,
  dados: DadosUsuario,
): Promise<void> {
  await setDoc(
    doc(db, 'usuarios', uid),
    {
      ...dados,
      atualizadoEm: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function salvarFotoUsuario(
  uid: string,
  fotoDataUrl: string,
): Promise<void> {
  if (
    fotoDataUrl.length > MAX_FOTO_PERFIL_DATA_URL_LENGTH ||
    !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(fotoDataUrl)
  ) {
    throw new Error('A foto precisa ser JPEG e estar dentro do limite permitido.');
  }

  await setDoc(
    doc(db, 'usuarios', uid),
    {
      fotoDataUrl,
      atualizadoEm: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function listarEnderecos(uid: string): Promise<Endereco[]> {
  const addressesRef = collection(db, 'usuarios', uid, 'enderecos');
  const snapshots = await getDocs(addressesRef);
  return snapshots.docs.map((snapshot) =>
    parseEndereco(snapshot.id, snapshot.data()),
  );
}

export async function salvarEndereco(
  uid: string,
  endereco: EnderecoParaSalvar,
): Promise<Endereco> {
  const addressesRef = collection(db, 'usuarios', uid, 'enderecos');
  const payload = {
    ...enderecoData(endereco),
    atualizadoEm: serverTimestamp(),
  };

  if (endereco.principal) {
    const currentAddresses = await getDocs(addressesRef);
    const batch = writeBatch(db);
    currentAddresses.docs.forEach((snapshot) => {
      if (snapshot.id !== endereco.id && snapshot.data().principal === true) {
        batch.update(snapshot.ref, {
          principal: false,
          atualizadoEm: serverTimestamp(),
        });
      }
    });

    const addressRef = endereco.id
      ? doc(addressesRef, endereco.id)
      : doc(addressesRef);
    if (endereco.id) {
      batch.update(addressRef, payload);
    } else {
      batch.set(addressRef, {
        ...payload,
        criadoEm: serverTimestamp(),
      });
    }
    await batch.commit();
    return { ...endereco, id: addressRef.id };
  }

  if (endereco.id) {
    await updateDoc(doc(addressesRef, endereco.id), payload);
    return { ...endereco, id: endereco.id };
  }

  const addressRef = await addDoc(addressesRef, {
    ...payload,
    criadoEm: serverTimestamp(),
  });
  return { ...endereco, id: addressRef.id };
}

export async function excluirEndereco(
  uid: string,
  enderecoId: string,
): Promise<void> {
  const addressesRef = collection(db, 'usuarios', uid, 'enderecos');
  const addressRef = doc(addressesRef, enderecoId);
  const addressSnapshot = await getDoc(addressRef);

  if (!addressSnapshot.exists()) {
    throw new Error('O endereço que você tentou excluir não foi encontrado.');
  }

  if (addressSnapshot.data().principal !== true) {
    await deleteDoc(addressRef);
    return;
  }

  const remaining = await getDocs(addressesRef);
  const nextPrimary = remaining.docs.find(
    (snapshot) => snapshot.id !== enderecoId,
  );
  const batch = writeBatch(db);
  batch.delete(addressRef);
  if (nextPrimary) {
    batch.update(nextPrimary.ref, {
      principal: true,
      atualizadoEm: serverTimestamp(),
    });
  }
  await batch.commit();
}

export async function listarPedidosUsuario(uid: string): Promise<Pedido[]> {
  const pedidosRef = collection(db, 'pedidos');
  const pedidosQuery = query(
    pedidosRef,
    where('usuarioId', '==', uid),
    orderBy('data', 'desc'),
  );
  const snapshots = await getDocs(pedidosQuery);
  return snapshots.docs.map((snapshot) =>
    parsePedido(snapshot.id, snapshot.data()),
  );
}
