"use client";

/**
 * Interface do estudo guiado por IA.
 * Ela oferece escolhas prontas porque uma caixa de texto vazia pode ser uma barreira para iniciantes.
 */

import { Bot, Check, Droplets, Heart, LoaderCircle, MessageCircleMore, Puzzle, Repeat2, Send, ShieldCheck, Sparkles, UserRound, Volume2 } from "lucide-react";
import { FormEvent, useState } from "react";

type ChatMessage = {
  id: string;
  role: "guide" | "child";
  text: string;
  demo?: boolean;
};

const suggestions = [
  { icon: Droplets, label: "Quero pedir água", context: "comunicacao" },
  { icon: Heart, label: "Quero falar como estou", context: "sentimentos" },
  { icon: Repeat2, label: "Quero aprender uma rotina", context: "rotina" },
  { icon: Puzzle, label: "Quero aprender cartões", context: "aprendizado" },
] as const;

export function AiStudy() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "guide", text: "Olá! Eu sou o Guia CAA. Vamos aprender juntos, uma escolha de cada vez. O que você quer praticar hoje?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState<(typeof suggestions)[number]["context"]>("aprendizado");

  function speak(text: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text.replaceAll(/\[|\]/g, ""));
    speech.lang = "pt-BR";
    speech.rate = 0.8;
    window.speechSynthesis.speak(speech);
  }

  async function askGuide(message: string, selectedContext = context) {
    const cleanMessage = message.trim();
    if (!cleanMessage || loading) return;

    setMessages((current) => [...current, { id: crypto.randomUUID(), role: "child", text: cleanMessage }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: cleanMessage, context: selectedContext }),
      });
      const data = (await response.json()) as { reply?: string; error?: string; demo?: boolean };
      const text = data.reply ?? data.error ?? "Não consegui responder agora. Vamos usar os cartões?";
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "guide", text, demo: data.demo }]);
    } catch {
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "guide", text: "A internet parece estar indisponível. Os cartões PECS continuam funcionando." }]);
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void askGuide(input);
  }

  return (
    <div className="ai-page">
      <section className="page-heading">
        <div><p className="eyebrow">Novo no CAA</p><h1>Estudo guiado por IA <Sparkles className="heading-sparkle" aria-hidden="true" /></h1><p>Pratique comunicação com ajuda visual e no seu próprio ritmo.</p></div>
        <div className="safe-ai-pill"><ShieldCheck size={20} /><div><strong>Ambiente guiado</strong><small>respostas curtas e protegidas</small></div></div>
      </section>

      <div className="ai-layout">
        <aside className="ai-guide-card">
          <div className="ai-orb"><Bot size={42} aria-hidden="true" /></div>
          <p className="eyebrow">Seu companheiro de estudo</p><h2>Guia CAA</h2><p>Eu ajudo a escolher palavras, montar frases e reconhecer sentimentos.</p>
          <div className="ai-guide-card__rules"><span><Check size={16} /> Uma pergunta por vez</span><span><Check size={16} /> Opções visuais</span><span><Check size={16} /> Sem julgamentos</span></div>
          <div className="adult-note"><ShieldCheck size={20} /><p><strong>Importante para o adulto:</strong> a IA apoia a prática, mas não faz diagnóstico nem substitui profissionais.</p></div>
        </aside>

        <section className="chat-panel" aria-label="Conversa com o Guia CAA">
          <div className="suggestion-row" aria-label="Sugestões de estudo">
            {suggestions.map((suggestion) => { const Icon = suggestion.icon; return <button key={suggestion.label} onClick={() => { setContext(suggestion.context); void askGuide(suggestion.label, suggestion.context); }} disabled={loading}><Icon size={18} aria-hidden="true" />{suggestion.label}</button>; })}
          </div>

          <div className="chat-messages" aria-live="polite">
            {messages.map((message) => (
              <article className={`chat-message chat-message--${message.role}`} key={message.id}>
                <span className="chat-message__avatar" aria-hidden="true">{message.role === "guide" ? <Bot size={21} /> : <UserRound size={21} />}</span>
                <div><p>{message.text}</p>{message.demo && <small>Resposta segura de demonstração</small>}</div>
                {message.role === "guide" && <button onClick={() => speak(message.text)} aria-label="Ouvir resposta"><Volume2 size={19} /></button>}
              </article>
            ))}
            {loading && <article className="chat-message chat-message--guide"><span className="chat-message__avatar"><Bot size={21} /></span><div className="typing"><i /><i /><i /><span className="sr-only">Guia escrevendo</span></div></article>}
          </div>

          <form className="chat-input" onSubmit={submit}>
            <MessageCircleMore size={22} aria-hidden="true" />
            <label className="sr-only" htmlFor="ai-message">Mensagem para o Guia CAA</label>
            <input id="ai-message" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Digite ou escolha uma opção acima..." maxLength={500} disabled={loading} />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Enviar mensagem">{loading ? <LoaderCircle className="spin" /> : <Send />}</button>
          </form>
        </section>
      </div>
    </div>
  );
}
