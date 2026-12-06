"use client";

import { useState } from "react";
import { nomeMes, somarMeses } from "@/lib/fatura";
import { IcDir, IcEsq, IcX } from "./icones";

const CORES_LETRA = ["bg-chiclete text-white", "bg-sol text-tinta", "bg-turquesa text-tinta", "bg-white text-tinta", "bg-laranja text-white"];
const GIROS = ["-rotate-6", "rotate-3", "-rotate-2", "rotate-6", "-rotate-3", "rotate-2"];

/** Título com letrinhas recortadas, estilo revista */
export function TituloRecortado({ texto }: { texto: string }) {
  let i = 0;
  return (
    <h1 className="flex flex-wrap items-center gap-x-0.5 gap-y-1" aria-label={texto}>
      {texto.split("").map((ch, k) => {
        if (ch === " ") return <span key={k} className="w-2" />;
        const idx = i++;
        return (
          <span
            key={k}
            aria-hidden
            className={`adesivo-sm inline-flex h-9 min-w-7 items-center justify-center rounded-md px-1 text-xl uppercase ${
              CORES_LETRA[idx % CORES_LETRA.length]
            } ${GIROS[idx % GIROS.length]} ${idx % 2 ? "font-bloco" : "font-display"}`}
          >
            {ch}
          </span>
        );
      })}
    </h1>
  );
}

export function SeletorMes({ mes, onChange }: { mes: string; onChange: (m: string) => void }) {
  return (
    <div className="adesivo flex items-center justify-between rounded-full bg-white px-2 py-1.5">
      <button
        className="adesivo-sm flex h-9 w-9 items-center justify-center rounded-full bg-turquesa"
        onClick={() => onChange(somarMeses(mes, -1))}
        aria-label="Mês anterior"
      >
        <IcEsq />
      </button>
      <div className="text-center leading-tight">
        <div className="font-bloco text-[10px] tracking-wide text-chiclete">fatura que vence em</div>
        <div className="font-display text-xl">{nomeMes(mes)}</div>
      </div>
      <button
        className="adesivo-sm flex h-9 w-9 items-center justify-center rounded-full bg-turquesa"
        onClick={() => onChange(somarMeses(mes, 1))}
        aria-label="Próximo mês"
      >
        <IcDir />
      </button>
    </div>
  );
}

export function Folha({ titulo, onFechar, children }: { titulo: string; onFechar: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-tinta/50" onClick={onFechar}>
      <div
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border-x-[2.5px] border-t-[2.5px] border-tinta bg-creme p-5 pb-[calc(env(safe-area-inset-bottom)+20px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl">{titulo}</h2>
          <button className="adesivo-sm flex h-9 w-9 items-center justify-center rounded-full bg-chiclete text-white" onClick={onFechar} aria-label="Fechar">
            <IcX />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-xs font-extrabold uppercase tracking-wide text-tinta/70">{rotulo}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "block w-full min-w-0 appearance-none rounded-xl border-2 border-tinta bg-white px-3 py-2 text-[16px] font-semibold text-tinta outline-none focus:bg-sol/20 focus:ring-2 focus:ring-chiclete";

export function Bolinha({ cor }: { cor: string }) {
  return <span className="inline-block h-3 w-3 shrink-0 rounded-full border-2 border-tinta" style={{ background: cor }} />;
}

export const botaoPrincipal =
  "adesivo w-full rounded-2xl bg-chiclete py-3 font-display text-lg text-white disabled:opacity-40 disabled:shadow-none";

export const botaoSecundario = "adesivo-sm rounded-2xl bg-white py-3 font-extrabold text-tinta disabled:opacity-40";

const CORES_AVATAR = ["#ff4fa3", "#14d3c2", "#ffd23f", "#ff8a3d", "#8b5cf6", "#3b82f6"];

export function Avatar({ nome, i }: { nome: string; i: number }) {
  return (
    <span
      className="adesivo-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-white"
      style={{ background: CORES_AVATAR[i % CORES_AVATAR.length] }}
    >
      {nome.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

const paraTexto = (v: number) => (v ? String(v).replace(".", ",") : "");

/**
 * Campo de número que deixa apagar tudo e digitar de novo (aceita vírgula).
 * Só avisa o valor novo quando o que foi digitado é um número válido.
 */
export function CampoNumero({
  valor,
  onChange,
  decimal = false,
  className = "",
  placeholder,
}: {
  valor: number;
  onChange: (v: number) => void;
  decimal?: boolean;
  className?: string;
  placeholder?: string;
}) {
  const [texto, setTexto] = useState(paraTexto(valor));
  const [ultimo, setUltimo] = useState(valor);

  // se o valor mudou por fora (ex: "dividir igual"), atualiza o campo
  if (valor !== ultimo) {
    setUltimo(valor);
    const atual = Number(texto.replace(",", "."));
    if (atual !== valor) setTexto(paraTexto(valor));
  }

  return (
    <input
      className={`${inputCls} ${className}`}
      type="text"
      inputMode={decimal ? "decimal" : "numeric"}
      placeholder={placeholder}
      value={texto}
      onChange={(e) => {
        const limpo = e.target.value.replace(decimal ? /[^\d.,-]/g : /[^\d]/g, "");
        setTexto(limpo);
        const n = Number(limpo.replace(",", "."));
        const novo = limpo === "" || Number.isNaN(n) ? 0 : n;
        setUltimo(novo);
        onChange(novo);
      }}
    />
  );
}
