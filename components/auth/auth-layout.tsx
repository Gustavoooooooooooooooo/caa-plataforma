/**
 * Cenário visual das telas de autenticação.
 * O texto à esquerda explica o propósito do projeto sem sobrecarregar o formulário.
 */

import { Heart, MessageCircleMore, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export function AuthLayout({ children, centered = false }: { children: React.ReactNode; centered?: boolean }) {
  return (
    <main className={centered ? "auth-page auth-page--centered" : "auth-page"}>
      <aside className="auth-story">
        <Logo priority />
        <div className="auth-story__content">
          <span className="auth-story__mascot" aria-hidden="true"><MessageCircleMore size={48} /></span>
          <p className="eyebrow">Cada expressão importa</p>
          <h2>Comunicação que acolhe, ensina e aproxima.</h2>
          <ul>
            <li><MessageCircleMore aria-hidden="true" /> Monte frases com cartões visuais.</li>
            <li><Sparkles aria-hidden="true" /> Aprenda no próprio ritmo.</li>
            <li><Heart aria-hidden="true" /> Celebre cada pequena conquista.</li>
          </ul>
        </div>
        <p className="auth-story__note">Projeto de TCC • Plataforma web responsiva</p>
      </aside>
      <div className="auth-page__form">{children}</div>
    </main>
  );
}
