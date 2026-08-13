"use client";

/**
 * Preferências de acessibilidade alteram somente a apresentação, nunca o conteúdo da criança.
 * As escolhas ficam no aparelho para que a experiência permaneça confortável no próximo acesso.
 */

import { Camera, Check, ChevronRight, Contrast, Database, Eye, LockKeyhole, Save, ShieldCheck, SlidersHorizontal, UserRound, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Preferences = {
  largeCards: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  soundFeedback: boolean;
};

const initialPreferences: Preferences = {
  largeCards: false,
  highContrast: false,
  reducedMotion: false,
  soundFeedback: true,
};

export function SettingsPanel() {
  const router = useRouter();
  const [preferences, setPreferences] = useState(initialPreferences);
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const savedPreferences = window.localStorage.getItem("caa-preferences");
    // A leitura ocorre depois da primeira pintura para preservar a hidratação do Next.js.
    const frame = window.requestAnimationFrame(() => {
      if (savedPreferences) setPreferences(JSON.parse(savedPreferences) as Preferences);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.largeCards = String(preferences.largeCards);
    document.documentElement.dataset.highContrast = String(preferences.highContrast);
    document.documentElement.dataset.reducedMotion = String(preferences.reducedMotion);
    window.localStorage.setItem("caa-preferences", JSON.stringify(preferences));
  }, [preferences]);

  function toggle(key: keyof Preferences) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  }

  function showStatus(message: string) {
    setStatus(message);
    window.setTimeout(() => setStatus(""), 3500);
  }

  return (
    <div className="settings-page">
      <section className="page-heading"><div><p className="eyebrow">Personalize com segurança</p><h1>Configurações</h1><p>Ajuste o CAA às necessidades da sua família.</p></div>{saved && <span className="saved-pill"><Check size={18} /> Preferência salva</span>}</section>
      {status && <p className="form-message form-message--success" role="status">{status}</p>}

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Seções de configuração">
          <a className="is-active" href="#profile"><UserRound /> Perfil da família <ChevronRight /></a>
          <a href="#accessibility"><Eye /> Acessibilidade <ChevronRight /></a>
          <a href="#privacy"><ShieldCheck /> Privacidade <ChevronRight /></a>
        </nav>

        <div className="settings-content">
          <section className="settings-section" id="profile">
            <div className="settings-section__title"><span className="metric-icon metric-icon--green"><UserRound /></span><div><h2>Perfil da família</h2><p>Informações usadas para identificar o responsável e o dependente.</p></div></div>
            <div className="profile-editor"><div className="profile-editor__avatar">FS<button aria-label="Alterar foto" onClick={() => showStatus("Envie uma foto quando o Supabase Storage estiver conectado.")}><Camera size={15} /></button></div><div><strong>Família Silva</strong><p>Responsável principal</p><button className="text-link" onClick={() => showStatus("Envie uma foto quando o Supabase Storage estiver conectado.")}>Alterar imagem</button></div></div>
            <div className="settings-form-grid">
              <label className="field"><span>Nome do responsável</span><span className="field__control"><input defaultValue="Mariana Silva" /></span></label>
              <label className="field"><span>E-mail</span><span className="field__control"><input type="email" defaultValue="mariana@exemplo.com" /></span></label>
              <label className="field"><span>Nome do dependente</span><span className="field__control"><input defaultValue="Lucas" /></span></label>
              <label className="field"><span>Ano de nascimento</span><span className="field__control"><input type="number" defaultValue="2018" /></span></label>
            </div>
            <button className="button button--primary" onClick={() => showStatus("Informações salvas neste aparelho para a demonstração.")}><Save size={19} /> Salvar informações</button>
          </section>

          <section className="settings-section" id="accessibility">
            <div className="settings-section__title"><span className="metric-icon metric-icon--blue"><SlidersHorizontal /></span><div><h2>Acessibilidade</h2><p>Um ajuste confortável pode fazer toda a diferença.</p></div></div>
            <div className="preference-list">
              <Preference icon={<Eye />} title="Cartões maiores" description="Aumenta figuras e áreas de toque no quadro PECS." active={preferences.largeCards} onToggle={() => toggle("largeCards")} />
              <Preference icon={<Contrast />} title="Contraste reforçado" description="Deixa contornos e textos mais marcados." active={preferences.highContrast} onToggle={() => toggle("highContrast")} />
              <Preference icon={<SlidersHorizontal />} title="Reduzir movimentos" description="Remove animações que podem causar desconforto." active={preferences.reducedMotion} onToggle={() => toggle("reducedMotion")} />
              <Preference icon={<Volume2 />} title="Retorno sonoro" description="Mantém a leitura em voz alta e sons de conquista." active={preferences.soundFeedback} onToggle={() => toggle("soundFeedback")} />
            </div>
          </section>

          <section className="settings-section" id="privacy">
            <div className="settings-section__title"><span className="metric-icon metric-icon--purple"><LockKeyhole /></span><div><h2>Privacidade e dados</h2><p>O responsável controla as informações da criança.</p></div></div>
            <div className="privacy-grid"><article><ShieldCheck /><div><strong>Dados protegidos por família</strong><p>As regras RLS impedem que uma conta consulte registros de outra.</p></div></article><article><Database /><div><strong>Exportar ou remover</strong><p>O projeto prevê portabilidade e exclusão dos dados pessoais.</p></div></article></div>
            <div className="security-actions"><button className="button button--secondary" onClick={() => router.push("/atualizar-senha")}>Alterar senha</button><button className="button button--danger" onClick={() => showStatus("A exclusão só será habilitada após a conexão segura do banco.")}>Solicitar exclusão da conta</button></div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Preference({ icon, title, description, active, onToggle }: { icon: React.ReactNode; title: string; description: string; active: boolean; onToggle: () => void }) {
  return (
    <div className="preference-item"><span className="preference-item__icon">{icon}</span><div><strong>{title}</strong><p>{description}</p></div><button className={active ? "switch is-active" : "switch"} role="switch" aria-checked={active} onClick={onToggle}><span /></button></div>
  );
}
