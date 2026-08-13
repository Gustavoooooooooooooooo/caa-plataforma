"use client";

/**
 * As trilhas transformam um objetivo grande em passos pequenos e previsíveis.
 * O mesmo conteúdo serve para a criança praticar e para o responsável organizar.
 */

import { ArrowLeft, BookOpen, Check, ChevronRight, Clock3, Lock, Pencil, Play, Plus, Search, Star, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { learningTrails } from "@/lib/demo-data";

const trailSteps: Record<string, { emoji: string; label: string }[]> = {
  banheiro: [
    { emoji: "🙋", label: "Eu" }, { emoji: "👉", label: "Quero" },
    { emoji: "🚻", label: "Banheiro" }, { emoji: "🚶", label: "Ir" },
  ],
  comida: [
    { emoji: "🙋", label: "Eu" }, { emoji: "👉", label: "Quero" },
    { emoji: "🍲", label: "Comida" }, { emoji: "🙏", label: "Por favor" },
  ],
};

export function TrailLibrary() {
  const [query, setQuery] = useState("");
  const [selectedTrail, setSelectedTrail] = useState<(typeof learningTrails)[number] | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [mode, setMode] = useState<"child" | "caregiver">("child");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (window.localStorage.getItem("caa-use-mode") === "caregiver") setMode("caregiver");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const filteredTrails = useMemo(
    () => learningTrails.filter((trail) => {
      const matchesQuery = trail.title.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR"));
      const matchesFilter = filter === "all" || (filter === "done" ? trail.progress === 100 : trail.progress > 0 && trail.progress < 100);
      return matchesQuery && matchesFilter;
    }),
    [filter, query],
  );

  const steps = selectedTrail ? trailSteps[selectedTrail.id] ?? [
    { emoji: selectedTrail.emoji, label: selectedTrail.title },
    { emoji: "👀", label: "Observar" },
    { emoji: "🧠", label: "Lembrar" },
    { emoji: "✅", label: "Praticar" },
  ] : [];

  function openTrail(trail: (typeof learningTrails)[number]) {
    setSelectedTrail(trail);
    setActiveStep(0);
  }

  if (selectedTrail) {
    const finished = activeStep >= steps.length;
    return (
      <div className="trail-session">
        <button className="back-button" onClick={() => setSelectedTrail(null)}><ArrowLeft size={20} /> Voltar às trilhas</button>
        <section className="trail-session__hero">
          <div className={`trail-session__icon card-color--${selectedTrail.color}`} aria-hidden="true">{selectedTrail.emoji}</div>
          <div><p className="eyebrow">Trilha em andamento</p><h1>{selectedTrail.title}</h1><p>Observe cada cartão e avance quando estiver confortável.</p></div>
          <span className="trail-session__counter">{Math.min(activeStep + 1, steps.length)} de {steps.length}</span>
        </section>

        <div className="progress-track" aria-label={`${Math.round((activeStep / steps.length) * 100)}% concluído`}><span style={{ width: `${(activeStep / steps.length) * 100}%` }} /></div>

        {!finished ? (
          <section className="practice-card">
            <p className="practice-card__instruction">Veja, fale e toque para continuar</p>
            <span className="practice-card__emoji" aria-hidden="true">{steps[activeStep].emoji}</span>
            <h2>{steps[activeStep].label}</h2>
            <button className="button button--primary" onClick={() => setActiveStep((current) => current + 1)}>
              Entendi <ChevronRight size={22} />
            </button>
          </section>
        ) : (
          <section className="practice-card practice-card--success">
            <Trophy className="practice-card__trophy" size={72} aria-hidden="true" />
            <h2>Trilha concluída!</h2><p>Você praticou todos os cartões. Que conquista linda!</p>
            <div className="reward-row"><span><Star fill="currentColor" /> +10 estrelas</span><span><Check /> 100%</span></div>
            <button className="button button--primary" onClick={() => setSelectedTrail(null)}>Escolher outra trilha</button>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="trails-page">
      <section className="page-heading">
        <div><p className="eyebrow">Aprender passo a passo</p><h1>{mode === "child" ? "Minhas trilhas" : "Gerir trilhas"}</h1><p>{mode === "child" ? "Escolha uma missão e avance no seu ritmo." : "Organize e acompanhe as atividades sugeridas para a criança."}</p></div>
        {mode === "caregiver" ? <button className="button button--primary" onClick={() => setNotice("O formulário de nova trilha será salvo no Supabase assim que houver uma vaga de projeto.")}><Plus size={20} /> Nova trilha</button> : <div className="stars-pill"><Star fill="currentColor" size={20} /><strong>128</strong><span>estrelas</span></div>}
      </section>
      {notice && <p className="form-message form-message--success" role="status">{notice}</p>}

      <section className="trail-summary">
        <article><span className="metric-icon metric-icon--green"><Trophy /></span><div><strong>8</strong><span>concluídas</span></div></article>
        <article><span className="metric-icon metric-icon--blue"><Play /></span><div><strong>3</strong><span>em andamento</span></div></article>
        <article><span className="metric-icon metric-icon--yellow"><Clock3 /></span><div><strong>42 min</strong><span>nesta semana</span></div></article>
      </section>

      <div className="content-toolbar">
        <div className="filter-pills"><button className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>Todas</button><button className={filter === "active" ? "is-active" : ""} onClick={() => setFilter("active")}>Em andamento</button><button className={filter === "done" ? "is-active" : ""} onClick={() => setFilter("done")}>Concluídas</button></div>
        <label className="search-field"><Search size={20} /><span className="sr-only">Pesquisar trilha</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar trilha..." /></label>
      </div>

      <section className="trail-grid" aria-label="Lista de trilhas">
        {filteredTrails.map((trail, index) => (
          <article className="trail-card" key={trail.id}>
            <div className={`trail-card__cover card-color--${trail.color}`}>
              <span aria-hidden="true">{trail.emoji}</span>
              {index === 0 && <span className="trail-card__badge">Recomendado</span>}
              {mode === "caregiver" && <button className="trail-card__edit" aria-label={`Editar ${trail.title}`} onClick={() => setNotice(`A edição de “${trail.title}” será ativada com o Supabase.`)}><Pencil size={17} /></button>}
            </div>
            <div className="trail-card__body">
              <h2>{trail.title}</h2>
              <p><BookOpen size={17} /> {trail.cards} cartões <span>•</span> <Clock3 size={17} /> {trail.minutes} min</p>
              <div className="trail-card__progress"><div><span>Progresso</span><strong>{trail.progress}%</strong></div><div className="progress-track"><span style={{ width: `${trail.progress}%` }} /></div></div>
              <button className="button button--secondary button--wide" onClick={() => openTrail(trail)}>{mode === "child" ? <><Play size={18} fill="currentColor" /> {trail.progress ? "Continuar" : "Começar"}</> : <><Pencil size={18} /> Ver detalhes</>}</button>
            </div>
          </article>
        ))}
        <article className="trail-card trail-card--locked" aria-label="Próxima trilha bloqueada"><Lock aria-hidden="true" /><h2>Nova conquista</h2><p>Conclua mais duas trilhas para desbloquear.</p></article>
      </section>
    </div>
  );
}
