"use client";

import { useState } from "react";
import { useDados } from "@/lib/store";
import { dinheiro, dividirIgual, mesDaFatura, nomeMes, novoId, hojeISO } from "@/lib/fatura";
import type { Compra, Dados } from "@/lib/tipos";
import { Campo, Folha, botaoPrincipal, inputCls } from "./ui";
import { IcAlerta, IcCalendario, IcX } from "./icones";

export type Rascunho = {
  id?: string;
  descricao: string;
  loja: string;
  valor: number;
  parcelas: number;
  data: string;
  cartaoId: string;
  divisao: { nome: string; valor: number }[];
};

export function rascunhoVazio(dados: Dados): Rascunho {
  return {
    descricao: "",
    loja: "",
    valor: 0,
    parcelas: 1,
    data: hojeISO(),
    cartaoId: dados.cartoes[0]?.id ?? "",
    divisao: [{ nome: "Eu", valor: 0 }],
  };
}

export function rascunhoDeCompra(c: Compra, dados: Dados): Rascunho {
  return {
    ...c,
    divisao: c.divisao.map((p) => ({
      nome: dados.pessoas.find((x) => x.id === p.pessoaId)?.nome ?? "?",
      valor: p.valor,
    })),
  };
}

const arred = (v: number) => Math.round(v * 100) / 100;

export function Editor({
  inicial,
  transcricao,
  observacao,
  onFechar,
}: {
  inicial: Rascunho[];
  transcricao?: string;
  observacao?: string;
  onFechar: () => void;
}) {
  const { dados, atualizar } = useDados();
  const [lista, setLista] = useState<Rascunho[]>(inicial);
  const editando = inicial.length === 1 && !!inicial[0].id;

  const mudar = (i: number, parcial: Partial<Rascunho>) =>
    setLista((l) => l.map((r, j) => (j === i ? { ...r, ...parcial } : r)));

  const problemas = lista.map((r) => {
    const soma = arred(r.divisao.reduce((s, p) => s + p.valor, 0));
    if (!r.cartaoId) return "Escolhe o cartão";
    if (!r.valor) return "Falta o valor";
    if (r.divisao.some((p) => !p.nome.trim())) return "Falta o nome de alguém na divisão";
    if (soma !== arred(r.valor)) return `A divisão soma ${dinheiro(soma)}, mas a compra é ${dinheiro(r.valor)}`;
    return "";
  });

  function salvar() {
    atualizar((d) => {
      const pessoas = [...d.pessoas];
      const idDe = (nome: string) => {
        const n = nome.trim();
        let p = pessoas.find((x) => x.nome.toLowerCase() === n.toLowerCase());
        if (!p) {
          p = { id: novoId(), nome: n };
          pessoas.push(p);
        }
        return p.id;
      };
      let compras = [...d.compras];
      for (const r of lista) {
        const compra: Compra = {
          id: r.id ?? novoId(),
          descricao: r.descricao.trim() || "Compra",
          loja: r.loja.trim(),
          valor: arred(r.valor),
          parcelas: Math.max(1, Math.round(r.parcelas)),
          data: r.data,
          cartaoId: r.cartaoId,
          divisao: r.divisao.map((p) => ({ pessoaId: idDe(p.nome), valor: arred(p.valor) })),
          criadaEm: Date.now(),
        };
        compras = r.id ? compras.map((c) => (c.id === r.id ? compra : c)) : [...compras, compra];
      }
      return { ...d, pessoas, compras };
    });
    onFechar();
  }

  function apagar() {
    if (!confirm("Apagar essa compra?")) return;
    atualizar((d) => ({ ...d, compras: d.compras.filter((c) => c.id !== inicial[0].id) }));
    onFechar();
  }

  const nomesPessoas = dados.pessoas.map((p) => p.nome);

  return (
    <Folha titulo={editando ? "Editar compra" : "Confere pra mim"} onFechar={onFechar}>
      {transcricao && (
        <div className="adesivo-sm mb-4 rounded-2xl bg-white p-3 text-sm font-semibold italic">“{transcricao}”</div>
      )}
      {observacao && (
        <div className="adesivo-sm mb-4 flex gap-2 rounded-2xl bg-sol p-3 text-sm font-bold">
          <IcAlerta className="mt-0.5 h-4 w-4 shrink-0" /> {observacao}
        </div>
      )}

      <datalist id="pessoas">
        {nomesPessoas.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      <div className="space-y-4">
        {lista.map((r, i) => {
          const cartao = dados.cartoes.find((c) => c.id === r.cartaoId);
          return (
            <div key={i} className="adesivo space-y-3 rounded-3xl bg-white p-4">
              <div className="grid grid-cols-2 gap-2">
                <Campo rotulo="O que foi">
                  <input className={inputCls} value={r.descricao} onChange={(e) => mudar(i, { descricao: e.target.value })} />
                </Campo>
                <Campo rotulo="Loja">
                  <input className={inputCls} value={r.loja} onChange={(e) => mudar(i, { loja: e.target.value })} />
                </Campo>
                <Campo rotulo="Valor total (R$)">
                  <input
                    className={inputCls}
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    value={r.valor || ""}
                    onChange={(e) => mudar(i, { valor: Number(e.target.value) })}
                  />
                </Campo>
                <Campo rotulo="Parcelas">
                  <input
                    className={inputCls}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={r.parcelas}
                    onChange={(e) => mudar(i, { parcelas: Number(e.target.value) })}
                  />
                </Campo>
                <Campo rotulo="Data">
                  <input className={inputCls} type="date" value={r.data} onChange={(e) => mudar(i, { data: e.target.value })} />
                </Campo>
                <Campo rotulo="Cartão">
                  <select className={inputCls} value={r.cartaoId} onChange={(e) => mudar(i, { cartaoId: e.target.value })}>
                    <option value="">Escolher…</option>
                    {dados.cartoes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </Campo>
              </div>

              {cartao && r.data && (
                <div className="flex items-center gap-1.5 rounded-xl border-2 border-tinta bg-turquesa px-3 py-2 text-xs font-bold">
                  <IcCalendario className="h-4 w-4 shrink-0" />
                  <span>
                    Entra na fatura de <b>{nomeMes(mesDaFatura(cartao, r.data))}</b>
                    {r.parcelas > 1 && ` · ${r.parcelas}x de ${dinheiro(r.valor / r.parcelas)}`}
                  </span>
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-tinta/70">De quem é</span>
                  <button
                    className="rounded-full border-2 border-tinta bg-sol px-2 py-0.5 text-xs font-extrabold"
                    onClick={() => {
                      const vals = dividirIgual(r.valor, r.divisao.length);
                      mudar(i, { divisao: r.divisao.map((p, k) => ({ ...p, valor: vals[k] })) });
                    }}
                  >
                    dividir igual
                  </button>
                </div>
                <div className="space-y-2">
                  {r.divisao.map((p, k) => (
                    <div key={k} className="flex gap-2">
                      <input
                        className={inputCls}
                        list="pessoas"
                        placeholder="Nome"
                        value={p.nome}
                        onChange={(e) =>
                          mudar(i, { divisao: r.divisao.map((x, j) => (j === k ? { ...x, nome: e.target.value } : x)) })
                        }
                      />
                      <input
                        className={`${inputCls} w-28`}
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        value={p.valor || ""}
                        onChange={(e) =>
                          mudar(i, {
                            divisao: r.divisao.map((x, j) => (j === k ? { ...x, valor: Number(e.target.value) } : x)),
                          })
                        }
                      />
                      <button
                        className="px-1 text-tinta/50"
                        aria-label="Tirar pessoa"
                        onClick={() => mudar(i, { divisao: r.divisao.filter((_, j) => j !== k) })}
                      >
                        <IcX />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  className="mt-2 text-xs font-extrabold text-chiclete"
                  onClick={() => mudar(i, { divisao: [...r.divisao, { nome: "", valor: 0 }] })}
                >
                  + pessoa
                </button>
              </div>

              {problemas[i] && <div className="text-xs font-extrabold text-chiclete">{problemas[i]}</div>}

              {!editando && lista.length > 1 && (
                <button className="text-xs font-bold text-tinta/50" onClick={() => setLista((l) => l.filter((_, j) => j !== i))}>
                  Descartar essa compra
                </button>
              )}
            </div>
          );
        })}
      </div>

      {lista.length === 0 && <p className="text-center text-sm font-semibold text-tinta/60">Nenhuma compra pra salvar.</p>}

      <button
        disabled={lista.length === 0 || problemas.some(Boolean)}
        onClick={salvar}
        className={`${botaoPrincipal} mt-5`}
      >
        {editando ? "Salvar" : lista.length > 1 ? `Salvar ${lista.length} compras` : "Salvar compra"}
      </button>
      {editando && (
        <button onClick={apagar} className="mt-3 w-full py-2 text-sm font-extrabold text-chiclete">
          Apagar compra
        </button>
      )}
    </Folha>
  );
}
