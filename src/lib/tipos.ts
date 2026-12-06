export type Cartao = {
  id: string;
  nome: string;
  fechamento: number; // dia do mês em que a fatura fecha
  vencimento: number; // dia do mês em que a fatura vence
  cor: string;
};

export type Pessoa = {
  id: string;
  nome: string;
};

// Quanto de uma compra é de cada pessoa (valores somam o total da compra)
export type Parte = {
  pessoaId: string;
  valor: number;
};

export type Compra = {
  id: string;
  descricao: string;
  loja: string;
  valor: number; // valor total (negativo quando é estorno)
  parcelas: number;
  data: string; // AAAA-MM-DD
  cartaoId: string;
  divisao: Parte[];
  criadaEm: number;
};

// Chave do pagamento: `${pessoaId}|${mes}` → true quando a pessoa já pagou aquele mês
export type Pagamentos = Record<string, boolean>;

export type Dados = {
  cartoes: Cartao[];
  pessoas: Pessoa[];
  compras: Compra[];
  pagamentos: Pagamentos;
};

// O que a IA devolve depois de ouvir o áudio
export type CompraInterpretada = {
  descricao: string;
  loja: string;
  valorTotal: number;
  parcelas: number;
  data: string;
  cartao: string;
  estorno: boolean;
  divisao: { pessoa: string; valor: number }[];
};

export type RespostaInterpretar = {
  transcricao: string;
  compras: CompraInterpretada[];
  observacao: string;
};
