# Quem Deve? 💜

App pra controlar as compras no cartão de crédito e saber quanto cada pessoa te deve, **falando**.

Você aperta o microfone, fala algo como _"minha mãe comprou 120 na Shopee em 3 vezes, dia 28"_ e a IA (Gemini) entende quem comprou, o valor, as parcelas, a loja e a data. O app já descobre em qual fatura cada parcela cai, usando o dia de fechamento e de vencimento do cartão.

## Funcionalidades

- 🎙️ Cadastro de compras por voz (ou texto), com várias compras numa fala só
- 💳 Vários cartões, cada um com o dia de fechamento e de vencimento
- 📅 Cálculo automático da fatura e das parcelas
- ⚖️ Divisão entre pessoas: igual ou com valores diferentes
- ↩️ Estornos
- ✅ Marcar quem já pagou em cada mês
- 📱 PWA: dá pra instalar no iPhone pela tela de início
- 💾 Backup e restauração dos dados

## Tecnologias

Next.js · React · TypeScript · Tailwind CSS · Gemini API · Web Audio API · PWA

## Como rodar

```bash
npm install
cp .env.example .env.local   # e cole sua chave do Gemini
npm run dev
```

Abra http://localhost:3000

## Como funciona a fatura

Compra feita **antes** do dia de fechamento entra na fatura daquele mês. No dia do fechamento ou **depois**, entra na fatura seguinte. Cada parcela vai para um mês depois da anterior.

Os dados ficam salvos no próprio celular (localStorage).
