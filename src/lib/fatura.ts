import type { Cartao, Compra } from "./tipos";

// Meses são guardados como "AAAA-MM" (ex: "2027-01")
export function chaveMes(ano: number, mes: number): string {
  const d = new Date(ano, mes, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function somarMeses(chave: string, n: number): string {
  const [a, m] = chave.split("-").map(Number);
  return chaveMes(a, m - 1 + n);
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function nomeMes(chave: string): string {
  const [a, m] = chave.split("-").map(Number);
  return `${MESES[m - 1]}/${a}`;
}

export function hojeISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Descobre em qual fatura (mês de vencimento) a compra cai.
 * Compra feita no dia do fechamento ou depois vai para a fatura seguinte.
 */
export function mesDaFatura(cartao: Cartao, dataISO: string): string {
  const [ano, mes, dia] = dataISO.split("-").map(Number);
  // mês (0-11) em que a fatura dessa compra fecha
  let mesFechamento = mes - 1;
  if (dia >= cartao.fechamento) mesFechamento += 1;
  // se o vencimento é num dia "menor" que o fechamento, vence no mês seguinte
  const mesVencimento = cartao.vencimento > cartao.fechamento ? mesFechamento : mesFechamento + 1;
  return chaveMes(ano, mesVencimento);
}

/** Fatura que está aberta hoje (a que está recebendo as compras novas) */
export function faturaAberta(cartao: Cartao): string {
  return mesDaFatura(cartao, hojeISO());
}

export type LancamentoMes = {
  compra: Compra;
  parcela: number; // 1, 2, 3...
  valorParcela: number;
  porPessoa: Record<string, number>;
};

/** Todas as parcelas que caem num mês, para um cartão (ou todos) */
export function lancamentosDoMes(
  compras: Compra[],
  cartoes: Cartao[],
  mes: string,
  cartaoId?: string,
): LancamentoMes[] {
  const lista: LancamentoMes[] = [];
  for (const compra of compras) {
    if (cartaoId && compra.cartaoId !== cartaoId) continue;
    const cartao = cartoes.find((c) => c.id === compra.cartaoId);
    if (!cartao) continue;
    const primeira = mesDaFatura(cartao, compra.data);
    for (let p = 0; p < compra.parcelas; p++) {
      if (somarMeses(primeira, p) !== mes) continue;
      const valorParcela = compra.valor / compra.parcelas;
      const porPessoa: Record<string, number> = {};
      for (const parte of compra.divisao) {
        porPessoa[parte.pessoaId] = (porPessoa[parte.pessoaId] ?? 0) + parte.valor / compra.parcelas;
      }
      lista.push({ compra, parcela: p + 1, valorParcela, porPessoa });
    }
  }
  return lista.sort((a, b) => b.compra.data.localeCompare(a.compra.data));
}

export function totaisPorPessoa(lancamentos: LancamentoMes[]): Record<string, number> {
  const tot: Record<string, number> = {};
  for (const l of lancamentos) {
    for (const [pid, v] of Object.entries(l.porPessoa)) tot[pid] = (tot[pid] ?? 0) + v;
  }
  return tot;
}

export function dinheiro(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Divide um valor igualmente, sem perder centavos */
export function dividirIgual(total: number, n: number): number[] {
  const centavos = Math.round(total * 100);
  const base = Math.trunc(centavos / n);
  const resto = centavos - base * n;
  return Array.from({ length: n }, (_, i) => (base + (i < Math.abs(resto) ? Math.sign(resto) : 0)) / 100);
}

export function novoId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
