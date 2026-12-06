"use client";

// Grava o microfone e converte para WAV 16kHz mono (formato que o Gemini aceita bem,
// inclusive vindo do Safari do iPhone, que grava em mp4).

export type Gravacao = { stop: () => Promise<{ base64: string; mimeType: string }>; cancelar: () => void };

export async function iniciarGravacao(): Promise<Gravacao> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream);
  const pedacos: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && pedacos.push(e.data);
  const inicio = Date.now();
  // pede pedacinhos a cada 250ms (alguns navegadores não entregam nada se esperar até o fim)
  recorder.start(250);

  const desligar = () => stream.getTracks().forEach((t) => t.stop());

  return {
    cancelar: () => {
      recorder.stop();
      desligar();
    },
    stop: () =>
      new Promise((resolve, reject) => {
        recorder.onstop = async () => {
          desligar();
          const blob = new Blob(pedacos, { type: recorder.mimeType || "audio/mp4" });
          if (blob.size === 0) {
            reject(
              new Error(
                "O microfone não mandou som nenhum. No Mac, vai em Ajustes do Sistema → Privacidade e Segurança → Microfone e liga pro seu navegador.",
              ),
            );
            return;
          }
          if (Date.now() - inicio < 1000) {
            reject(new Error("Gravação muito curta. Toca, fala a compra e só depois toca de novo pra parar."));
            return;
          }
          try {
            const wav = await paraWav(blob);
            const base64 = await blobBase64(wav);
            if (!base64) throw new Error("vazio");
            resolve({ base64, mimeType: "audio/wav" });
          } catch {
            try {
              const base64 = await blobBase64(blob);
              if (!base64) throw new Error("vazio");
              resolve({ base64, mimeType: blob.type.split(";")[0] });
            } catch {
              reject(new Error("Não consegui ler o áudio gravado. Tenta de novo."));
            }
          }
        };
        // garante que o último pedaço chegue antes de parar
        if (recorder.state === "recording") recorder.requestData();
        recorder.stop();
      }),
  };
}

async function paraWav(blob: Blob): Promise<Blob> {
  const ctx = new AudioContext();
  const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
  await ctx.close();

  if (!audio.duration || audio.duration < 0.3) throw new Error("áudio vazio");
  const taxa = 16000;
  const offline = new OfflineAudioContext(1, Math.ceil(audio.duration * taxa), taxa);
  const fonte = offline.createBufferSource();
  fonte.buffer = audio;
  fonte.connect(offline.destination);
  fonte.start();
  const render = await offline.startRendering();
  const amostras = render.getChannelData(0);

  const buffer = new ArrayBuffer(44 + amostras.length * 2);
  const v = new DataView(buffer);
  const txt = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  txt(0, "RIFF");
  v.setUint32(4, 36 + amostras.length * 2, true);
  txt(8, "WAVE");
  txt(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, taxa, true);
  v.setUint32(28, taxa * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  txt(36, "data");
  v.setUint32(40, amostras.length * 2, true);
  amostras.forEach((s, i) => {
    const x = Math.max(-1, Math.min(1, s));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  });
  return new Blob([buffer], { type: "audio/wav" });
}

function blobBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}
