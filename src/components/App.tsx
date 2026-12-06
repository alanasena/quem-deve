"use client";

import { useState } from "react";
import { DadosProvider, useDados } from "@/lib/store";
import { chaveMes, faturaAberta } from "@/lib/fatura";
import type { Compra } from "@/lib/tipos";
import { Editor, rascunhoDeCompra, type Rascunho } from "./Editor";
import { Gravador } from "./Gravador";
import { Ajustes, Compras, Inicio, Pessoas } from "./Telas";
import { TituloRecortado } from "./ui";
import { AdBrilho, IcCartao, IcCasa, IcMic, IcPessoas, IcRecibo } from "./icones";

const ABAS = [
  { id: "inicio", rotulo: "Início", Icone: IcCasa },
  { id: "compras", rotulo: "Compras", Icone: IcRecibo },
  { id: "pessoas", rotulo: "Pessoas", Icone: IcPessoas },
  { id: "ajustes", rotulo: "Cartões", Icone: IcCartao },
];

export default function App() {
  return (
    <DadosProvider>
      <Conteudo />
    </DadosProvider>
  );
}

function Conteudo() {
  const { dados, carregado } = useDados();
  const [aba, setAba] = useState("inicio");
  const [mesEscolhido, setMes] = useState<string | null>(null);
  const [gravando, setGravando] = useState(false);
  const [editor, setEditor] = useState<{ rascunhos: Rascunho[]; transcricao?: string; observacao?: string } | null>(null);

  // só roda no celular, depois de carregar os dados (nunca durante o build)
  if (!carregado) return null;

  // por padrão mostra a fatura que está aberta no primeiro cartão
  const hoje = new Date();
  const mes = mesEscolhido ?? (dados.cartoes[0] ? faturaAberta(dados.cartoes[0]) : chaveMes(hoje.getFullYear(), hoje.getMonth()));

  return (
    <div className="mx-auto min-h-dvh max-w-lg px-4 pb-32 pt-[calc(env(safe-area-inset-top)+18px)]">
      <header className="relative mb-5 flex items-center">
        <TituloRecortado texto="Quem Deve?" />
        <AdBrilho className="absolute -top-1 right-1 h-9 w-9 rotate-12" cor="#ffd23f" />
        <AdBrilho className="absolute right-10 top-7 h-5 w-5" cor="#14d3c2" />
      </header>

      {aba === "inicio" && <Inicio mes={mes} setMes={setMes} irPara={setAba} />}
      {aba === "compras" && (
        <Compras mes={mes} setMes={setMes} onEditar={(c: Compra) => setEditor({ rascunhos: [rascunhoDeCompra(c, dados)] })} />
      )}
      {aba === "pessoas" && <Pessoas mes={mes} />}
      {aba === "ajustes" && <Ajustes />}

      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-lg border-t-[2.5px] border-tinta bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="relative grid grid-cols-5 items-end">
          {ABAS.slice(0, 2).map((a) => (
            <BotaoAba key={a.id} {...a} ativa={aba === a.id} onClick={() => setAba(a.id)} />
          ))}
          <div className="flex justify-center">
            <button
              onClick={() => setGravando(true)}
              disabled={dados.cartoes.length === 0}
              className="adesivo -mt-8 mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-chiclete text-white disabled:opacity-40"
              aria-label="Nova compra por voz"
            >
              <IcMic className="h-8 w-8" />
            </button>
          </div>
          {ABAS.slice(2).map((a) => (
            <BotaoAba key={a.id} {...a} ativa={aba === a.id} onClick={() => setAba(a.id)} />
          ))}
        </div>
      </nav>

      {gravando && (
        <Gravador
          onFechar={() => setGravando(false)}
          onResultado={(r) => {
            setGravando(false);
            setEditor(r);
          }}
        />
      )}
      {editor && (
        <Editor
          inicial={editor.rascunhos}
          transcricao={editor.transcricao}
          observacao={editor.observacao}
          onFechar={() => setEditor(null)}
        />
      )}
    </div>
  );
}

function BotaoAba({
  rotulo,
  Icone,
  ativa,
  onClick,
}: {
  rotulo: string;
  Icone: (p: { className?: string }) => React.ReactNode;
  ativa: boolean;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-extrabold">
      <span className={`flex h-8 w-12 items-center justify-center rounded-full ${ativa ? "adesivo-sm bg-sol" : "text-tinta/45"}`}>
        <Icone className="h-5 w-5" />
      </span>
      <span className={ativa ? "text-tinta" : "text-tinta/45"}>{rotulo}</span>
    </button>
  );
}
