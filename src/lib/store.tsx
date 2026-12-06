"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Dados } from "./tipos";

const CHAVE = "quemdeve:v1";

export const CORES = ["#ff4fa3", "#14d3c2", "#ffd23f", "#ff8a3d", "#8b5cf6", "#3b82f6"];

const VAZIO: Dados = {
  cartoes: [],
  pessoas: [{ id: "eu", nome: "Eu" }],
  compras: [],
  pagamentos: {},
};

type Ctx = {
  dados: Dados;
  carregado: boolean;
  atualizar: (fn: (d: Dados) => Dados) => void;
  substituir: (d: Dados) => void;
};

const DadosContext = createContext<Ctx | null>(null);

export function DadosProvider({ children }: { children: React.ReactNode }) {
  const [dados, setDados] = useState<Dados>(VAZIO);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (salvo) setDados({ ...VAZIO, ...JSON.parse(salvo) });
    } catch {
      // se der erro, começa vazio
    }
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(dados));
    } catch {
      // armazenamento cheio ou bloqueado
    }
  }, [dados, carregado]);

  const atualizar = useCallback((fn: (d: Dados) => Dados) => setDados((d) => fn(d)), []);
  const substituir = useCallback((d: Dados) => setDados({ ...VAZIO, ...d }), []);

  return (
    <DadosContext.Provider value={{ dados, carregado, atualizar, substituir }}>
      {children}
    </DadosContext.Provider>
  );
}

export function useDados() {
  const ctx = useContext(DadosContext);
  if (!ctx) throw new Error("useDados precisa estar dentro do DadosProvider");
  return ctx;
}
