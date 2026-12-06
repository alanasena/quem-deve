"use client";

import { useRef, useState } from "react";
import { CORES, useDados } from "@/lib/store";
import { dinheiro, faturaAberta, lancamentosDoMes, nomeMes, novoId, totaisPorPessoa } from "@/lib/fatura";
import type { Cartao, Compra, Dados } from "@/lib/tipos";
import { Avatar, Bolinha, Campo, CampoNumero, Folha, SeletorMes, botaoPrincipal, botaoSecundario, inputCls } from "./ui";
import { AdCelular, AdCoracao, AdEstrela, IcCheck, IcX } from "./icones";

/* ---------------- INÍCIO ---------------- */

export function Inicio({ mes, setMes, irPara }: { mes: string; setMes: (m: string) => void; irPara: (t: string) => void }) {
  const { dados, atualizar } = useDados();
  const lanc = lancamentosDoMes(dados.compras, dados.cartoes, mes);
  const total = lanc.reduce((s, l) => s + l.valorParcela, 0);
  const porPessoa = totaisPorPessoa(lanc);
  const outros = dados.pessoas.filter((p) => p.id !== "eu" && Math.abs(porPessoa[p.id] ?? 0) >= 0.005);
  const pago = (pid: string) => !!dados.pagamentos[`${pid}|${mes}`];
  const falta = outros.filter((p) => !pago(p.id)).reduce((s, p) => s + porPessoa[p.id], 0);

  if (dados.cartoes.length === 0) {
    return (
      <div className="adesivo relative mt-8 rounded-3xl bg-white p-6 text-center">
        <AdEstrela className="absolute -right-3 -top-5 h-12 w-12 rotate-12" />
        <AdCelular className="mx-auto h-20 w-20 -rotate-6" />
        <h2 className="mt-3 font-display text-2xl">Bora começar!</h2>
        <p className="mt-1 font-semibold text-tinta/70">Cadastra seu cartão com o dia que a fatura fecha e o dia que vence.</p>
        <button onClick={() => irPara("ajustes")} className={`${botaoPrincipal} mt-5`}>
          Cadastrar cartão
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SeletorMes mes={mes} onChange={setMes} />

      <div className="adesivo relative rounded-3xl bg-chiclete p-5 text-white">
        <AdEstrela className="absolute -right-3 -top-4 h-14 w-14 rotate-12" />
        <div className="font-bloco text-xs tracking-wide">total das faturas</div>
        <div className="font-display text-[40px] leading-tight [text-shadow:3px_3px_0_#1b1b2f]">{dinheiro(total)}</div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="adesivo-sm rounded-2xl bg-sol px-3 py-2 text-tinta">
            <div className="text-[11px] font-extrabold uppercase">seu</div>
            <div className="font-display text-lg">{dinheiro(porPessoa["eu"] ?? 0)}</div>
          </div>
          <div className="adesivo-sm rounded-2xl bg-turquesa px-3 py-2 text-tinta">
            <div className="text-[11px] font-extrabold uppercase">ainda te devem</div>
            <div className="font-display text-lg">{dinheiro(falta)}</div>
          </div>
        </div>
      </div>

      {dados.cartoes.length > 1 && (
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
          {dados.cartoes.map((c) => {
            const t = lancamentosDoMes(dados.compras, dados.cartoes, mes, c.id).reduce((s, l) => s + l.valorParcela, 0);
            return (
              <div key={c.id} className="adesivo-sm min-w-36 overflow-hidden rounded-2xl bg-white">
                <div className="h-2" style={{ background: c.cor }} />
                <div className="p-3">
                  <div className="text-xs font-extrabold uppercase text-tinta/60">{c.nome}</div>
                  <div className="font-display text-lg">{dinheiro(t)}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="adesivo relative rounded-3xl bg-white p-4">
        <h3 className="mb-1 font-display text-xl">Quem te deve</h3>
        {outros.length === 0 && (
          <div className="flex items-center gap-3 py-3 font-semibold text-tinta/60">
            <AdCoracao className="h-8 w-8" /> Ninguém nessa fatura!
          </div>
        )}
        {outros.map((p, i) => (
          <div key={p.id} className="flex items-center gap-3 border-b-2 border-dashed border-tinta/15 py-3 last:border-0">
            <Avatar nome={p.nome} i={i} />
            <span className={`flex-1 font-extrabold ${pago(p.id) ? "text-tinta/40 line-through" : ""}`}>{p.nome}</span>
            <span className={`font-display ${pago(p.id) ? "text-tinta/40" : ""}`}>{dinheiro(porPessoa[p.id])}</span>
            <button
              onClick={() => atualizar((d) => ({ ...d, pagamentos: { ...d.pagamentos, [`${p.id}|${mes}`]: !pago(p.id) } }))}
              className={`adesivo-sm flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                pago(p.id) ? "bg-turquesa" : "bg-white"
              }`}
            >
              {pago(p.id) ? (
                <>
                  <IcCheck className="h-3.5 w-3.5" /> pagou
                </>
              ) : (
                "pagou?"
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- COMPRAS ---------------- */

const CHIPS = ["bg-sol", "bg-turquesa", "bg-chiclete text-white", "bg-laranja text-white"];

export function Compras({ mes, setMes, onEditar }: { mes: string; setMes: (m: string) => void; onEditar: (c: Compra) => void }) {
  const { dados } = useDados();
  const lanc = lancamentosDoMes(dados.compras, dados.cartoes, mes);
  const pessoaIdx = (id: string) => Math.max(0, dados.pessoas.findIndex((p) => p.id === id));
  const nome = (id: string) => dados.pessoas.find((p) => p.id === id)?.nome ?? "?";

  return (
    <div className="space-y-5">
      <SeletorMes mes={mes} onChange={setMes} />
      {lanc.length === 0 && (
        <div className="adesivo flex flex-col items-center rounded-3xl bg-white py-8 font-semibold text-tinta/60">
          <AdCelular className="mb-2 h-14 w-14 rotate-6" />
          Nenhuma compra nessa fatura.
        </div>
      )}
      <div className="space-y-3">
        {lanc.map((l) => {
          const cartao = dados.cartoes.find((c) => c.id === l.compra.cartaoId);
          const [, m, d] = l.compra.data.split("-");
          return (
            <button
              key={`${l.compra.id}-${l.parcela}`}
              onClick={() => onEditar(l.compra)}
              className="adesivo-sm w-full rounded-2xl bg-white p-3 text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate font-extrabold">
                    {l.compra.descricao}
                    {l.compra.loja && <span className="font-semibold text-tinta/50"> · {l.compra.loja}</span>}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-tinta/50">
                    {cartao && <Bolinha cor={cartao.cor} />}
                    {d}/{m}
                    {l.compra.parcelas > 1 && ` · parcela ${l.parcela}/${l.compra.parcelas}`}
                  </div>
                </div>
                <div className={`shrink-0 font-display text-lg ${l.valorParcela < 0 ? "text-turquesa" : ""}`}>
                  {dinheiro(l.valorParcela)}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.entries(l.porPessoa).map(([pid, v]) => (
                  <span
                    key={pid}
                    className={`rounded-full border-2 border-tinta px-2 py-0.5 text-[11px] font-extrabold ${CHIPS[pessoaIdx(pid) % CHIPS.length]}`}
                  >
                    {nome(pid)} {dinheiro(v)}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- PESSOAS ---------------- */

export function Pessoas({ mes }: { mes: string }) {
  const { dados, atualizar } = useDados();
  const [novo, setNovo] = useState("");
  const porPessoa = totaisPorPessoa(lancamentosDoMes(dados.compras, dados.cartoes, mes));

  const usada = (id: string) => dados.compras.some((c) => c.divisao.some((p) => p.pessoaId === id));

  return (
    <div className="space-y-4">
      <div className="adesivo relative rounded-3xl bg-white p-4">
        <AdCoracao className="absolute -right-3 -top-4 h-11 w-11 rotate-12" />
        <h3 className="font-display text-xl">Pessoas</h3>
        <p className="mb-3 text-xs font-bold text-tinta/50">valores da fatura de {nomeMes(mes)}</p>
        {dados.pessoas.map((p, i) => (
          <div key={p.id} className="flex items-center gap-2 border-b-2 border-dashed border-tinta/15 py-2 last:border-0">
            <Avatar nome={p.nome} i={i} />
            <input
              className="min-w-0 flex-1 rounded-lg px-2 py-1 text-[16px] font-extrabold outline-none focus:bg-sol/30 disabled:bg-transparent"
              value={p.nome}
              disabled={p.id === "eu"}
              onChange={(e) =>
                atualizar((d) => ({ ...d, pessoas: d.pessoas.map((x) => (x.id === p.id ? { ...x, nome: e.target.value } : x)) }))
              }
            />
            <span className="font-display">{dinheiro(porPessoa[p.id] ?? 0)}</span>
            {p.id !== "eu" && !usada(p.id) && (
              <button
                className="p-1 text-tinta/40"
                aria-label="Apagar"
                onClick={() => atualizar((d) => ({ ...d, pessoas: d.pessoas.filter((x) => x.id !== p.id) }))}
              >
                <IcX />
              </button>
            )}
          </div>
        ))}
        <div className="mt-3 flex gap-2">
          <input className={inputCls} placeholder="Nova pessoa" value={novo} onChange={(e) => setNovo(e.target.value)} />
          <button
            disabled={!novo.trim()}
            onClick={() => {
              atualizar((d) => ({ ...d, pessoas: [...d.pessoas, { id: novoId(), nome: novo.trim() }] }));
              setNovo("");
            }}
            className="adesivo-sm rounded-xl bg-turquesa px-4 font-display text-xl disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>
      <p className="px-2 text-center text-xs font-bold text-tinta/50">
        A IA também cria pessoas sozinha quando você fala um nome novo.
      </p>
    </div>
  );
}

/* ---------------- CARTÕES / AJUSTES ---------------- */

export function Ajustes() {
  const { dados, atualizar, substituir } = useDados();
  const [editando, setEditando] = useState<Cartao | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);

  function exportar() {
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `quem-deve-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  }

  async function importar(f: File) {
    try {
      const d = JSON.parse(await f.text()) as Dados;
      if (!Array.isArray(d.compras) || !Array.isArray(d.cartoes)) throw new Error();
      if (confirm("Isso vai substituir tudo que está no app pelo backup. Continuar?")) substituir(d);
    } catch {
      alert("Esse arquivo não parece um backup do app.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <h3 className="font-display text-xl">Meus cartões</h3>
        {dados.cartoes.map((c, i) => (
          <button
            key={c.id}
            onClick={() => setEditando(c)}
            className={`adesivo relative block w-full overflow-hidden rounded-3xl p-4 text-left ${i % 2 ? "rotate-1" : "-rotate-1"}`}
            style={{ background: c.cor }}
          >
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full border-[2.5px] border-tinta bg-white/30" />
            <div className="font-display text-2xl text-white [text-shadow:2px_2px_0_#1b1b2f]">{c.nome}</div>
            <div className="mt-4 flex gap-2 text-xs font-extrabold">
              <span className="rounded-full border-2 border-tinta bg-white px-2 py-0.5">fecha dia {c.fechamento}</span>
              <span className="rounded-full border-2 border-tinta bg-white px-2 py-0.5">vence dia {c.vencimento}</span>
            </div>
            <div className="mt-2 text-xs font-extrabold text-tinta">fatura aberta: {nomeMes(faturaAberta(c))}</div>
          </button>
        ))}
        <button
          onClick={() =>
            setEditando({ id: "", nome: "", fechamento: 0, vencimento: 0, cor: CORES[dados.cartoes.length % CORES.length] })
          }
          className="w-full rounded-3xl border-[2.5px] border-dashed border-tinta bg-white/60 py-4 font-display text-lg"
        >
          + adicionar cartão
        </button>
      </div>

      <div className="adesivo rounded-3xl bg-sol p-4">
        <h3 className="font-display text-xl">Backup</h3>
        <p className="mb-3 text-xs font-bold">Seus dados ficam só nesse celular. Faz um backup de vez em quando!</p>
        <div className="flex gap-2">
          <button onClick={exportar} className={`${botaoSecundario} flex-1 text-sm`}>
            Baixar backup
          </button>
          <button onClick={() => arquivo.current?.click()} className={`${botaoSecundario} flex-1 text-sm`}>
            Restaurar
          </button>
          <input
            ref={arquivo}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && importar(e.target.files[0])}
          />
        </div>
      </div>

      {editando && (
        <EditorCartao
          cartao={editando}
          onFechar={() => setEditando(null)}
          onSalvar={(c) => {
            atualizar((d) => ({
              ...d,
              cartoes: c.id ? d.cartoes.map((x) => (x.id === c.id ? c : x)) : [...d.cartoes, { ...c, id: novoId() }],
            }));
            setEditando(null);
          }}
          onApagar={
            editando.id && !dados.compras.some((x) => x.cartaoId === editando.id)
              ? () => {
                  atualizar((d) => ({ ...d, cartoes: d.cartoes.filter((x) => x.id !== editando.id) }));
                  setEditando(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

function EditorCartao({
  cartao,
  onFechar,
  onSalvar,
  onApagar,
}: {
  cartao: Cartao;
  onFechar: () => void;
  onSalvar: (c: Cartao) => void;
  onApagar?: () => void;
}) {
  const [c, setC] = useState(cartao);
  const diaOk = (d: number) => Number.isInteger(d) && d >= 1 && d <= 31;
  const valido = c.nome.trim() && diaOk(c.fechamento) && diaOk(c.vencimento);
  return (
    <Folha titulo={cartao.id ? "Editar cartão" : "Novo cartão"} onFechar={onFechar}>
      <div className="adesivo space-y-3 rounded-3xl bg-white p-4">
        <Campo rotulo="Nome do cartão">
          <input className={inputCls} placeholder="Nubank, Inter…" value={c.nome} onChange={(e) => setC({ ...c, nome: e.target.value })} />
        </Campo>
        <div className="grid grid-cols-2 gap-2">
          <Campo rotulo="Dia que fecha">
            <CampoNumero valor={c.fechamento} onChange={(v) => setC({ ...c, fechamento: v })} />
          </Campo>
          <Campo rotulo="Dia que vence">
            <CampoNumero valor={c.vencimento} onChange={(v) => setC({ ...c, vencimento: v })} />
          </Campo>
        </div>
        <Campo rotulo="Cor">
          <div className="flex gap-2">
            {CORES.map((cor) => (
              <button
                key={cor}
                onClick={() => setC({ ...c, cor })}
                className={`h-9 w-9 rounded-full border-[2.5px] border-tinta ${c.cor === cor ? "scale-110 shadow-[2px_2px_0_#1b1b2f]" : ""}`}
                style={{ background: cor }}
                aria-label={cor}
              />
            ))}
          </div>
        </Campo>
      </div>
      <p className="mt-3 px-1 text-xs font-bold text-tinta/60">Compras feitas no dia do fechamento ou depois entram na fatura seguinte.</p>
      {!valido && c.nome.trim() && (
        <p className="mt-2 px-1 text-xs font-extrabold text-chiclete">Os dias precisam ser de 1 a 31.</p>
      )}
      <button disabled={!valido} onClick={() => onSalvar({ ...c, nome: c.nome.trim() })} className={`${botaoPrincipal} mt-4`}>
        Salvar
      </button>
      {onApagar && (
        <button onClick={onApagar} className="mt-3 w-full py-2 text-sm font-extrabold text-chiclete">
          Apagar cartão
        </button>
      )}
    </Folha>
  );
}
