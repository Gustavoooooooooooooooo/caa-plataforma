"use client";

/**
 * Quadro PECS: a criança escolhe cartões e o sistema monta uma frase na ordem dos toques.
 * A função de voz lê a frase usando o recurso já disponível no celular ou computador.
 */

import { Apple, Check, ChevronRight, Flame, Heart, MapPin, MousePointerClick, PartyPopper, RotateCcw, Search, Sparkles, Trash2, UsersRound, Volume2, X, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { pecsCards, type PecsCard } from "@/lib/demo-data";

const categories = [
  { id: "todos", label: "Todos", icon: Sparkles },
  { id: "pessoas", label: "Pessoas", icon: UsersRound },
  { id: "verbos", label: "Ações", icon: MousePointerClick },
  { id: "alimentos", label: "Alimentos", icon: Apple },
  { id: "lugares", label: "Lugares", icon: MapPin },
  { id: "sentimentos", label: "Sentimentos", icon: Heart },
];

const presets = [
  { label: "Quero água", ids: ["eu", "quero", "agua"] },
  { label: "Quero lanche", ids: ["eu", "quero", "lanche"] },
  { label: "Ir ao banheiro", ids: ["eu", "quero", "banheiro"] },
  { label: "Preciso de ajuda", ids: ["eu", "quero", "ajuda"] },
];

export function CommunicationBoard() {
  const [selected, setSelected] = useState<PecsCard[]>([]);
  const [category, setCategory] = useState("todos");
  const [query, setQuery] = useState("");
  const [celebrating, setCelebrating] = useState(false);

  const visibleCards = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return pecsCards.filter((card) => {
      const belongsToCategory = category === "todos" || card.category === category;
      const matchesQuery = !normalizedQuery || card.label.toLocaleLowerCase("pt-BR").includes(normalizedQuery);
      return belongsToCategory && matchesQuery;
    });
  }, [category, query]);

  const phrase = selected.map((card) => card.label).join(" ");

  function addCard(card: PecsCard) {
    setSelected((current) => [...current, card]);
  }

  function removeCard(index: number) {
    setSelected((current) => current.filter((_, cardIndex) => cardIndex !== index));
  }

  function speak(text = phrase) {
    if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "pt-BR";
    speech.rate = 0.82;
    window.speechSynthesis.speak(speech);
  }

  function applyPreset(ids: string[]) {
    const presetCards = ids
      .map((id) => pecsCards.find((card) => card.id === id))
      .filter((card): card is PecsCard => Boolean(card));
    setSelected(presetCards);
    speak(presetCards.map((card) => card.label).join(" "));
  }

  function finishPhrase() {
    if (!phrase) return;
    speak();
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 2200);
    // Quando o Supabase estiver ligado, este é o ponto onde o evento será salvo no histórico.
  }

  return (
    <div className="communication-page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Comunicação visual</p>
          <h1>O que você quer dizer?</h1>
          <p>Escolha os cartões. Eles vão aparecer na frase na mesma ordem.</p>
        </div>
        <div className="streak-pill"><Flame aria-hidden="true" /><div><strong>4 dias</strong><small>praticando</small></div></div>
      </section>

      {celebrating && (
        <div className="celebration" role="status">
          <PartyPopper aria-hidden="true" />
          <strong>Muito bem!</strong> Sua mensagem foi comunicada.
        </div>
      )}

      <section className="sentence-builder" aria-label="Construtor de frase">
        <div className="sentence-builder__top">
          <div><span className="step-badge">1</span><div><strong>Minha frase</strong><small>{selected.length ? `${selected.length} ${selected.length === 1 ? "cartão" : "cartões"}` : "Toque em um cartão para começar"}</small></div></div>
          <div className="sentence-builder__actions">
            <button className="icon-button" onClick={() => speak()} disabled={!phrase} aria-label="Ouvir frase"><Volume2 /></button>
            <button className="icon-button icon-button--danger" onClick={() => setSelected([])} disabled={!selected.length} aria-label="Limpar frase"><Trash2 /></button>
          </div>
        </div>

        <div className={selected.length ? "sentence-strip" : "sentence-strip sentence-strip--empty"}>
          {selected.length ? selected.map((card, index) => (
            <div className={`sentence-token card-color--${card.color}`} key={`${card.id}-${index}`}>
              <button onClick={() => removeCard(index)} aria-label={`Remover ${card.label}`}><X size={16} /></button>
              <span aria-hidden="true">{card.emoji}</span><strong>{card.label}</strong>
              {index < selected.length - 1 && <ChevronRight className="sentence-token__arrow" size={18} aria-hidden="true" />}
            </div>
          )) : (
            <><MousePointerClick aria-hidden="true" /><p>Sua frase será montada aqui</p></>
          )}
        </div>

        <button className="button button--speak" onClick={finishPhrase} disabled={!phrase}>
          <Volume2 size={24} aria-hidden="true" /> Falar frase
        </button>
      </section>

      <section className="quick-phrases" aria-labelledby="quick-title">
        <div className="section-title"><span className="step-badge">2</span><div><h2 id="quick-title">Frases rápidas</h2><p>Atalhos para necessidades comuns</p></div></div>
        <div className="quick-phrases__list">
          {presets.map((preset) => <button key={preset.label} onClick={() => applyPreset(preset.ids)}><Zap size={17} aria-hidden="true" />{preset.label}</button>)}
        </div>
      </section>

      <section className="card-library" aria-labelledby="cards-title">
        <div className="card-library__header">
          <div className="section-title"><span className="step-badge">3</span><div><h2 id="cards-title">Escolha os cartões</h2><p>Explore por categoria ou pesquise uma palavra</p></div></div>
          <label className="search-field"><Search size={20} aria-hidden="true" /><span className="sr-only">Pesquisar cartão</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar..." /></label>
        </div>

        <div className="category-tabs" role="tablist" aria-label="Categorias de cartões">
          {categories.map((item) => { const Icon = item.icon; return <button key={item.id} role="tab" aria-selected={category === item.id} className={category === item.id ? "is-active" : ""} onClick={() => setCategory(item.id)}><Icon size={18} aria-hidden="true" />{item.label}</button>; })}
        </div>

        <div className="pecs-grid">
          {visibleCards.map((card) => (
            <button className={`pecs-card card-color--${card.color}`} key={card.id} onClick={() => addCard(card)} aria-label={`Adicionar ${card.label} à frase`}>
              <span className="pecs-card__check" aria-hidden="true"><Check size={15} /></span>
              <span className="pecs-card__image" aria-hidden="true">{card.emoji}</span>
              <strong>{card.label}</strong>
              <small>{card.category}</small>
            </button>
          ))}
        </div>

        {!visibleCards.length && <div className="inline-empty"><RotateCcw aria-hidden="true" /><p>Nenhum cartão encontrado. Tente outra palavra.</p><button className="text-link" onClick={() => { setQuery(""); setCategory("todos"); }}>Limpar busca</button></div>}
      </section>
    </div>
  );
}
