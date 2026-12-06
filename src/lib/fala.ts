"use client";

// Transcrição ao vivo usando o reconhecimento de voz do próprio navegador.
// É bem mais rápido que mandar o áudio: o texto vai aparecendo enquanto você fala.

type EventoFala = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};

type Reconhecedor = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: EventoFala) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export function temFalaAoVivo(): boolean {
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return !!(w.SpeechRecognition ?? w.webkitSpeechRecognition);
}

export type Escuta = {
  parar: () => void; // termina e entrega o texto em onFim
  cancelar: () => void; // termina sem entregar nada
};

const ERROS_GRAVES = ["not-allowed", "service-not-allowed", "network", "audio-capture", "language-not-supported"];

export function escutar(opts: {
  aoVivo: (texto: string) => void;
  onFim: (texto: string) => void;
  onFalha: () => void; // reconhecimento não funciona aqui → usar gravação de áudio
}): Escuta {
  const w = window as unknown as {
    SpeechRecognition?: new () => Reconhecedor;
    webkitSpeechRecognition?: new () => Reconhecedor;
  };
  const Classe = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Classe) {
    opts.onFalha();
    return { parar: () => {}, cancelar: () => {} };
  }

  const rec = new Classe();
  rec.lang = "pt-BR";
  rec.continuous = true;
  rec.interimResults = true;

  let finais = "";
  let parcial = "";
  let parando = false;
  let cancelado = false;
  let falhou = false;

  rec.onresult = (e) => {
    parcial = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finais += r[0].transcript + " ";
      else parcial += r[0].transcript;
    }
    opts.aoVivo((finais + parcial).trim());
  };

  rec.onerror = (e) => {
    if (ERROS_GRAVES.includes(e.error)) falhou = true;
  };

  rec.onend = () => {
    if (cancelado) return;
    if (falhou && !finais && !parcial) {
      opts.onFalha();
      return;
    }
    // o navegador às vezes para sozinho depois de um silêncio: continua ouvindo
    if (!parando) {
      finais += parcial ? parcial + " " : "";
      parcial = "";
      try {
        rec.start();
        return;
      } catch {
        // se não conseguir reiniciar, entrega o que já tem
      }
    }
    opts.onFim((finais + parcial).trim());
  };

  rec.start();

  return {
    parar: () => {
      parando = true;
      rec.stop();
    },
    cancelar: () => {
      cancelado = true;
      rec.abort();
    },
  };
}
