// Recebe o áudio (ou texto) e pede pro Gemini transformar em compras organizadas.

type Corpo = {
  audioBase64?: string;
  mimeType?: string;
  texto?: string;
  contexto: {
    hoje: string;
    cartoes: { id: string; nome: string; fechamento: number; vencimento: number }[];
    pessoas: string[];
  };
};

// Modelos em ordem de preferência (o mais rápido primeiro). Se um não existir mais
// ou estiver sem cota, tenta o próximo.
const MODELOS = [process.env.GEMINI_MODEL, "gemini-flash-lite-latest", "gemini-flash-latest"].filter(Boolean) as string[];

// Cada modelo é tentado primeiro com o "pensamento" no mínimo (bem mais rápido)
// e, se ele não aceitar essa opção, sem ela.
type Tentativa = { modelo: string; extra: object };
const TENTATIVAS: Tentativa[] = MODELOS.flatMap((modelo) => [
  { modelo, extra: { thinkingConfig: { thinkingLevel: "minimal" } } },
  { modelo, extra: {} },
]);

// lembra qual tentativa funcionou, pra ir direto nela nas próximas vezes
let tentativaBoa: Tentativa | null = null;

const ESQUEMA = {
  type: "OBJECT",
  properties: {
    transcricao: { type: "STRING" },
    observacao: { type: "STRING" },
    compras: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          descricao: { type: "STRING" },
          loja: { type: "STRING" },
          valorTotal: { type: "NUMBER" },
          parcelas: { type: "INTEGER" },
          data: { type: "STRING" },
          cartao: { type: "STRING" },
          estorno: { type: "BOOLEAN" },
          divisao: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: { pessoa: { type: "STRING" }, valor: { type: "NUMBER" } },
              required: ["pessoa", "valor"],
            },
          },
        },
        required: ["descricao", "loja", "valorTotal", "parcelas", "data", "cartao", "estorno", "divisao"],
      },
    },
  },
  required: ["transcricao", "compras", "observacao"],
};

function instrucoes(ctx: Corpo["contexto"]) {
  return `Você organiza as compras no cartão de crédito da Alana. Ela fala (em português do Brasil) compras que ela ou outras pessoas fizeram no cartão dela.

Hoje é ${ctx.hoje}.
Cartões cadastrados: ${JSON.stringify(ctx.cartoes)}
Pessoas já cadastradas: ${JSON.stringify(ctx.pessoas)}

Regras:
- "transcricao": escreva exatamente o que ela falou (se veio texto, repita o texto).
- Uma entrada em "compras" para cada compra mencionada.
- "valorTotal" é o valor TOTAL da compra. Se ela disser "3 parcelas de 40", o total é 120. Se disser "120 em 3 vezes", o total é 120.
- "parcelas": 1 se ela não falar de parcelas.
- "data" no formato AAAA-MM-DD. Sem data falada, use hoje. "Ontem" = dia anterior. "Dia 28" = o dia 28 mais recente que não esteja no futuro.
- "cartao": o "id" do cartão citado. Se existir só um cartão, use ele. Se não der pra saber, "".
- "estorno": true se for estorno/devolução/reembolso. Nesse caso valorTotal e os valores da divisão ficam NEGATIVOS.
- "divisao": de quem é a compra. Os valores precisam somar o valorTotal.
  - "meu", "minha", "pra mim" = pessoa "Eu".
  - Use o nome das pessoas já cadastradas quando bater ("minha mãe" → "Mãe" se "Mãe" existir). Pessoa nova: nome curto com inicial maiúscula ("minha tia" → "Tia", "meu namorado" → "Namorado").
  - "Dividido igualmente entre eu e minha mãe" = metade pra cada.
  - Se ela disser quanto é de cada um, use esses valores.
- "descricao": curta (ex: "Televisão", "Bronzeador"). "loja": onde comprou, ou "" se não disse.
- "observacao": se algo ficou confuso ou faltou informação, explique em uma frase curta. Senão, "".`;
}

export async function POST(request: Request) {
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) {
    return Response.json({ erro: "Falta a GEMINI_API_KEY no arquivo .env.local" }, { status: 500 });
  }

  const corpo = (await request.json()) as Corpo;
  const partes: object[] = [{ text: instrucoes(corpo.contexto) }];
  if (corpo.audioBase64) {
    partes.push({ inline_data: { mime_type: corpo.mimeType ?? "audio/wav", data: corpo.audioBase64 } });
  } else if (corpo.texto) {
    partes.push({ text: `O que ela disse: ${corpo.texto}` });
  } else {
    return Response.json({ erro: "Não chegou nem áudio nem texto" }, { status: 400 });
  }

  let ultimoErro = "";
  const fila = tentativaBoa ? [tentativaBoa, ...TENTATIVAS.filter((t) => t !== tentativaBoa)] : TENTATIVAS;
  for (const tentativa of fila) {
    const { modelo } = tentativa;
    const comeco = Date.now();
    let resp: Response;
    try {
      resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": chave },
        body: JSON.stringify({
          contents: [{ role: "user", parts: partes }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: ESQUEMA,
            temperature: 0.1,
            ...tentativa.extra,
          },
        }),
      },
    );
    } catch (e) {
      ultimoErro = `${modelo}: sem conexão (${e instanceof Error ? e.message : e})`;
      continue;
    }

    console.log(`[gemini] ${modelo}${Object.keys(tentativa.extra).length ? " (rápido)" : ""} → ${resp.status} em ${((Date.now() - comeco) / 1000).toFixed(1)}s`);

    if (!resp.ok) {
      const txt = await resp.text();
      ultimoErro = `${modelo}: ${resp.status} ${txt.slice(0, 300)}`;
      if (txt.includes("API_KEY_INVALID") || txt.includes("API key not valid")) {
        return Response.json(
          { erro: "Sua chave do Gemini está errada. Confere o .env.local e reinicia o npm run dev.", detalhe: ultimoErro },
          { status: 401 },
        );
      }
      // modelo não existe, sem cota ou fora do ar → tenta o próximo
      if ([400, 403, 404, 429, 500, 503].includes(resp.status)) continue;
      break;
    }

    const json = await resp.json();
    const texto: string = (json.candidates?.[0]?.content?.parts ?? [])
      .filter((p: { text?: string; thought?: boolean }) => p.text && !p.thought)
      .map((p: { text: string }) => p.text)
      .join("");
    try {
      const resultado = JSON.parse(texto);
      tentativaBoa = tentativa;
      return Response.json(resultado);
    } catch {
      ultimoErro = "A IA respondeu num formato estranho. Tenta de novo.";
    }
  }

  console.error("Erro no Gemini:", ultimoErro);
  const semCota = ultimoErro.includes(" 429 ");
  return Response.json(
    {
      erro: semCota ? "Acabou o limite grátis do Gemini por agora. Espera um pouquinho e tenta de novo." : "Não consegui entender agora. Tenta de novo.",
      detalhe: ultimoErro,
    },
    { status: 502 },
  );
}
