"use client";

/**
 * Tela de acompanhamento do responsável.
 * Mostra fatos da rotina em linguagem simples, sem gráficos, notas ou comparação entre crianças.
 */

import Link from "next/link";
import {
  BookOpenCheck,
  CheckCircle2,
  ClipboardPenLine,
  ImagePlus,
  MessageCircleMore,
  MoreHorizontal,
  Plus,
  Save,
  Search,
  Sparkles,
  Waypoints,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { pecsCards, type PecsCard } from "@/lib/demo-data";

// Exemplos temporários que serão trocados pelo histórico real do Supabase.
const recentActivities = [
  { title: "Comunicou: Eu quero água", time: "Hoje, 14:32", context: "Comunicação" },
  { title: "Reconheceu o cartão Feliz", time: "Hoje, 10:18", context: "Sentimentos" },
  { title: "Concluiu a trilha Ir ao banheiro", time: "Ontem, 19:45", context: "Trilha guiada" },
  { title: "Comunicou: Eu quero lanche", time: "Ontem, 16:20", context: "Comunicação" },
];

export function EvolutionDashboard() {
  // Estados locais mantêm a demonstração funcional antes da conexão com o banco.
  const [cards, setCards] = useState(pecsCards);
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [note, setNote] = useState("");
  const [savedNote, setSavedNote] = useState("");

  // Filtra os cartões enquanto o responsável digita, sem recarregar a página.
  const visibleCards = useMemo(
    () => cards.filter((card) => card.label.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR"))),
    [cards, query],
  );

  // Cria um cartão temporário para demonstrar o fluxo antes do Supabase.
  function addDemoCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const label = String(form.get("label") ?? "").trim();
    if (!label) return;

    const newCard: PecsCard = {
      id: `${label.toLocaleLowerCase("pt-BR").replaceAll(" ", "-")}-${Date.now()}`,
      label,
      emoji: String(form.get("emoji") ?? "🖼️"),
      category: "objetos",
      grammar: "objeto",
      color: "green",
    };

    setCards((current) => [newCard, ...current]);
    setDrawerOpen(false);
    setNotice(`Cartão “${label}” adicionado à demonstração.`);
  }

  // Salva uma observação somente nesta tela até o banco definitivo estar pronto.
  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanNote = note.trim();
    if (!cleanNote) return;
    setSavedNote(cleanNote);
    setNote("");
    setNotice("Observação salva nesta demonstração.");
  }

  return (
    <div className="dashboard-page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Área do responsável</p>
          <h1>Acompanhamento</h1>
          <p>Veja o que aconteceu na rotina e prepare o próximo momento de comunicação.</p>
        </div>
        <button className="button button--primary" onClick={() => setDrawerOpen(true)}>
          <Plus size={20} /> Novo cartão
        </button>
      </section>

      <div className="demo-notice">
        <Sparkles size={19} aria-hidden="true" />
        <p><strong>Demonstração segura.</strong> Aqui não há ranking, nota ou comparação entre crianças.</p>
      </div>
      {notice ? <div className="form-message form-message--success" role="status">{notice}</div> : null}

      <section className="caregiver-actions" aria-label="Atalhos do responsável">
        <a className="caregiver-action" href="#cartoes">
          <span className="caregiver-action__icon caregiver-action__icon--green"><BookOpenCheck /></span>
          <div><strong>Gerir cartões</strong><p>Organize palavras e figuras da rotina.</p></div>
        </a>
        <Link className="caregiver-action" href="/app/trilhas">
          <span className="caregiver-action__icon caregiver-action__icon--purple"><Waypoints /></span>
          <div><strong>Gerir trilhas</strong><p>Prepare sequências curtas e previsíveis.</p></div>
        </Link>
        <a className="caregiver-action" href="#observacoes">
          <span className="caregiver-action__icon caregiver-action__icon--yellow"><ClipboardPenLine /></span>
          <div><strong>Registrar observação</strong><p>Anote um contexto importante do dia.</p></div>
        </a>
      </section>

      <section className="caregiver-grid">
        <article className="panel">
          <div className="panel__header">
            <div><p className="eyebrow">Linha do tempo</p><h2>Atividades recentes</h2><p>Somente acontecimentos, sem pontuação.</p></div>
          </div>
          <div className="recent-list">
            {recentActivities.map((item) => (
              <div className="recent-item" key={`${item.title}-${item.time}`}>
                <span className="recent-item__icon" aria-hidden="true"><MessageCircleMore /></span>
                <div><strong>{item.title}</strong><small>{item.time}</small></div>
                <span className="context-pill">{item.context}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel note-panel" id="observacoes">
          <div className="panel__header">
            <div><p className="eyebrow">Diário da rotina</p><h2>Nova observação</h2><p>Registre o contexto em poucas palavras.</p></div>
          </div>
          <form className="note-form" onSubmit={saveNote}>
            <label htmlFor="caregiver-note">O que você percebeu?</label>
            <textarea id="caregiver-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ex.: Pediu água sozinho durante o almoço." rows={5} required />
            <button className="button button--primary button--wide" type="submit"><Save size={19} /> Salvar observação</button>
          </form>
          {savedNote ? (
            <div className="saved-note"><CheckCircle2 aria-hidden="true" /><div><strong>Última observação</strong><p>{savedNote}</p></div></div>
          ) : null}
        </article>
      </section>

      <section className="dictionary-section" id="cartoes">
        <div className="panel__header">
          <div><p className="eyebrow">Vocabulário da família</p><h2>Cartões da rotina</h2><p>Personalize o conteúdo com palavras conhecidas pela criança.</p></div>
          <label className="search-field"><Search size={20} /><span className="sr-only">Pesquisar cartão</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar cartão..." /></label>
        </div>
        <div className="dictionary-grid">
          {visibleCards.slice(0, 8).map((card) => (
            <article key={card.id} className={`dictionary-card card-color--${card.color}`}>
              <span aria-hidden="true">{card.emoji}</span>
              <div><strong>{card.label}</strong><small>{card.category}</small></div>
              <button aria-label={`Editar ${card.label}`} onClick={() => setNotice(`A edição de “${card.label}” será liberada após conectar o Supabase.`)}><MoreHorizontal /></button>
            </article>
          ))}
        </div>
      </section>

      {drawerOpen ? (
        <div className="drawer-backdrop" role="presentation" onMouseDown={() => setDrawerOpen(false)}>
          <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer__header"><div><p className="eyebrow">Personalizar vocabulário</p><h2 id="drawer-title">Novo cartão</h2></div><button className="icon-button" onClick={() => setDrawerOpen(false)} aria-label="Fechar"><X /></button></div>
            <form className="drawer__form" onSubmit={addDemoCard}>
              <label className="field"><span>Palavra do cartão</span><span className="field__control"><input name="label" placeholder="Ex.: Vovó" required /></span></label>
              <label className="field"><span>Figura temporária</span><span className="field__control"><input name="emoji" placeholder="Ex.: 👵" maxLength={8} /></span></label>
              <div className="upload-placeholder"><ImagePlus aria-hidden="true" /><strong>Imagem PECS</strong><p>O arquivo definitivo será guardado no Supabase Storage.</p><button className="button button--secondary" type="button" onClick={() => setNotice("Envie as imagens PECS para ativarmos o catálogo definitivo.")}>Como enviar as imagens</button></div>
              <button className="button button--primary button--wide" type="submit">Adicionar cartão</button>
            </form>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
