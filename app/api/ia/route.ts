/**
 * Endpoint seguro do tutor: recebe uma mensagem curta e conversa com o modelo no servidor.
 * A credencial da IA nunca vai para o navegador, por isso este código não pode virar componente cliente.
 */

import { generateText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const requestSchema = z.object({
  message: z.string().trim().min(1).max(500),
  context: z.enum(["comunicacao", "sentimentos", "rotina", "aprendizado"]).default("aprendizado"),
});

const tutorInstructions = `
Você é o Guia CAA, um tutor visual acolhedor para uma criança autista que pode estar começando a se comunicar.
Responda sempre em português do Brasil, com no máximo 70 palavras e frases curtas.
Use linguagem concreta, respeitosa e sem infantilização exagerada.
Comece validando a tentativa de comunicação. Depois ensine UMA coisa por vez.
Quando ajudar, sugira de 2 a 4 cartões PECS entre colchetes, como [EU] [QUERO] [ÁGUA].
Faça somente uma pergunta simples por resposta e ofereça duas opções claras.
Nunca dê diagnóstico, conduta médica, promessa de cura ou orientação de emergência.
Se houver risco, dor intensa ou perigo, peça para chamar um adulto de confiança imediatamente.
Não diga que substitui fonoaudiólogo, psicólogo, terapeuta ocupacional, professor ou médico.
`;

function demoReply(message: string) {
  const normalized = message.toLocaleLowerCase("pt-BR");
  if (normalized.includes("triste") || normalized.includes("sentimento")) {
    return "Obrigado por me contar. Podemos mostrar esse sentimento com [EU] [ESTOU] [TRISTE]. Você quer pedir [AJUDA] ou fazer uma [PAUSA]?";
  }
  if (normalized.includes("água") || normalized.includes("sede")) {
    return "Muito bem por comunicar! Vamos montar: [EU] [QUERO] [ÁGUA]. Agora toque nos cartões nessa ordem. Você quer água ou suco?";
  }
  return "Vamos aprender juntos, um passo por vez. Primeiro escolha o que você precisa: [COMER] ou [BEBER]? Toque em uma opção para continuar.";
}

export async function POST(request: Request) {
  try {
    const parsed = requestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Envie uma mensagem curta para o guia." }, { status: 400 });
    }

    // Sem credencial local, entregamos uma resposta demonstrativa previsível para a apresentação.
    const aiConfigured = Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
    if (!aiConfigured) {
      return NextResponse.json({ reply: demoReply(parsed.data.message), demo: true });
    }

    const { text } = await generateText({
      model: "openai/gpt-5.6-terra",
      system: tutorInstructions,
      prompt: `Contexto escolhido: ${parsed.data.context}. Mensagem da criança: ${parsed.data.message}`,
      maxOutputTokens: 240,
      temperature: 0.35,
    });

    return NextResponse.json({ reply: text, demo: false });
  } catch {
    // Uma queda do provedor não deve interromper a ferramenta principal de comunicação.
    return NextResponse.json(
      { error: "O guia está descansando por um instante. Tente novamente ou use os cartões PECS." },
      { status: 503 },
    );
  }
}

