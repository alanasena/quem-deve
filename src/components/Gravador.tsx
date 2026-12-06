"use client";

import { useEffect, useRef, useState } from "react";
import { useDados } from "@/lib/store";
import { iniciarGravacao, type Gravacao } from "@/lib/audio";
import { escutar, temFalaAoVivo, type Escuta } from "@/lib/fala";
import { hojeISO } from "@/lib/fatura";
import type { RespostaInterpretar } from "@/lib/tipos";
import type { Rascunho } from "./Editor";
import { Folha, botaoSecundario, inputCls } from "./ui";
import { AdBrilho, IcMic, IcParar } from "./icones";

type Estado = "pronto" | "gravando" | "pensando";

const LIMITE_SEGUNDOS = 90;

export function Gravador({
  onFechar,
  onResultado,
}: {
  onFechar: () => void;
  onResultado: (r: { rascunhos: Rascunho[]; transcricao: string; observacao: string }) => void;
}) {
  const { dados } = useDados();
  const [estado, setEstado] = useState<Estado>("pronto");
  const [segundos, setSegundos] = useState(0);
  const [erro, setErro] = useState("");
  const [detalhe, setDetalhe] = useState("");
  const [texto, setTexto] = useState("");
  const [aoVivo, setAoVivo] = useState("");
  const gravacao = useRef<Gravacao | null>(null);
  const escuta = useRef<Escuta | null>(null);

  useEffect(() => {
    if (estado !== "gravando") return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [estado]);

  useEffect(
    () => () => {
      gravacao.current?.cancelar();
      escuta.current?.cancelar();
    },
    [],
  );

  async function enviar(conteudo: { audioBase64?: string; mimeType?: string; texto?: string }) {
    setEstado("pensando");
    setErro("");
    setDetalhe("");
    try {
      const resp = await fetch("/api/interpretar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...conteudo,
          contexto: {
            hoje: hojeISO(),
            cartoes: dados.cartoes.map(({ id, nome, fechamento, vencimento }) => ({ id, nome, fechamento, vencimento })),
            pessoas: dados.pessoas.map((p) => p.nome),
          },
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        setDetalhe(json.detalhe ?? "");
        throw new Error(json.erro ?? "Deu erro");
      }
      const r = json as RespostaInterpretar;
      const cartaoValido = (id: string) => (dados.cartoes.some((c) => c.id === id) ? id : "");
      onResultado({
        transcricao: r.transcricao,
        observacao: r.observacao,
        rascunhos: r.compras.map((c) => ({
          descricao: c.descricao,
          loja: c.loja,
          valor: c.valorTotal,
          parcelas: c.parcelas || 1,
          data: c.data || hojeISO(),
          cartaoId: cartaoValido(c.cartao) || (dados.cartoes.length === 1 ? dados.cartoes[0].id : ""),
          divisao: c.divisao.map((p) => ({ nome: p.pessoa, valor: p.valor })),
        })),
      });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Deu erro");
      setEstado("pronto");
    }
  }

  // Gravação de áudio (reserva, quando o navegador não transcreve sozinho)
  async function gravarAudio() {
    try {
      gravacao.current = await iniciarGravacao();
      setSegundos(0);
      setEstado("gravando");
    } catch {
      setErro("Não consegui usar o microfone. Confere se você deu permissão pro navegador usar o microfone.");
      setEstado("pronto");
    }
  }

  async function apertarMic() {
    if (estado === "gravando") {
      // modo rápido: o texto já está pronto, só manda
      if (escuta.current) {
        const e = escuta.current;
        escuta.current = null;
        setEstado("pensando");
        e.parar();
        return;
      }
      const g = gravacao.current;
      gravacao.current = null;
      if (!g) return;
      setEstado("pensando");
      try {
        const audio = await g.stop();
        enviar({ audioBase64: audio.base64, mimeType: audio.mimeType });
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não consegui ler o áudio. Tenta de novo.");
        setEstado("pronto");
      }
      return;
    }

    setErro("");
    setDetalhe("");
    setAoVivo("");
    if (!temFalaAoVivo()) return gravarAudio();

    setSegundos(0);
    setEstado("gravando");
    escuta.current = escutar({
      aoVivo: setAoVivo,
      onFim: (t) => {
        if (t) enviar({ texto: t });
        else {
          setErro("Não ouvi nada. Toca e fala de novo, pertinho do microfone.");
          setEstado("pronto");
        }
      },
      onFalha: () => {
        escuta.current = null;
        gravarAudio();
      },
    });
  }

  // para sozinho se passar do limite
  useEffect(() => {
    if (estado === "gravando" && segundos >= LIMITE_SEGUNDOS) apertarMic();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segundos]);

  return (
    <Folha titulo="Nova compra" onFechar={onFechar}>
      <div className="flex flex-col items-center py-4">
        <button
          onClick={apertarMic}
          disabled={estado === "pensando"}
          className={`adesivo relative flex h-32 w-32 items-center justify-center rounded-full text-tinta transition ${
            estado === "gravando" ? "bg-chiclete text-white" : "bg-turquesa"
          } disabled:opacity-60`}
          aria-label={estado === "gravando" ? "Parar gravação" : "Gravar"}
        >
          {estado === "gravando" && <span className="absolute inset-0 animate-ping rounded-full bg-chiclete opacity-40" />}
          <AdBrilho className="absolute -right-2 -top-2 h-9 w-9" cor="#ffd23f" />
          <span className="relative">
            {estado === "gravando" ? (
              <IcParar className="h-12 w-12" />
            ) : estado === "pensando" ? (
              <span className="font-display text-4xl">...</span>
            ) : (
              <IcMic className="h-14 w-14" />
            )}
          </span>
        </button>
        <p className="mt-5 text-center text-sm font-bold text-tinta/70">
          {estado === "pronto" && "Toca e fala. Ex: “minha mãe comprou 120 na Shopee em 3 vezes, dia 28”"}
          {estado === "gravando" && `Ouvindo… ${segundos}s · toca de novo pra terminar`}
          {estado === "pensando" && "Entendendo o que você falou..."}
        </p>
        {aoVivo && estado !== "pronto" && (
          <div className="adesivo-sm mt-4 w-full rounded-2xl bg-white p-3 text-center font-bold">“{aoVivo}”</div>
        )}
        {erro && (
          <div className="adesivo-sm mt-4 w-full rounded-2xl bg-chiclete px-3 py-2 text-center text-sm font-extrabold text-white">
            {erro}
            {detalhe && <div className="mt-1 break-words text-[11px] font-semibold opacity-80">{detalhe}</div>}
          </div>
        )}
      </div>

      {estado === "pronto" && (
        <div className="mt-2 space-y-2">
          <div className="text-center font-bloco text-xs text-chiclete">ou escreve</div>
          <textarea
            className={`${inputCls} min-h-20`}
            placeholder="35 meu no iFood ontem…"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          <button
            disabled={!texto.trim()}
            onClick={() => enviar({ texto })}
            className={`${botaoSecundario} w-full bg-sol`}
          >
            Enviar texto
          </button>
          <button
            onClick={() =>
              onResultado({
                transcricao: "",
                observacao: "",
                rascunhos: [
                  {
                    descricao: "",
                    loja: "",
                    valor: 0,
                    parcelas: 1,
                    data: hojeISO(),
                    cartaoId: dados.cartoes[0]?.id ?? "",
                    divisao: [{ nome: "Eu", valor: 0 }],
                  },
                ],
              })
            }
            className="w-full py-2 text-sm font-extrabold text-tinta/60 underline"
          >
            Preencher na mão
          </button>
        </div>
      )}
    </Folha>
  );
}
