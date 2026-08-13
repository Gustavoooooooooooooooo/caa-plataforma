"use client";

/**
 * A moldura principal organiza menu, cabeçalho e troca de perfil de uso.
 * É como um corredor: muda de placa conforme a criança ou o responsável entra,
 * mas todas as salas continuam dentro da mesma plataforma.
 */

import { Baby, Bot, ChevronDown, ClipboardList, Lightbulb, LogOut, MessageSquareText, Route, Settings, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { hasSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";

type UseMode = "child" | "caregiver";

const childNavigation = [
  { href: "/app/comunicar", label: "Comunicar", icon: MessageSquareText },
  { href: "/app/trilhas", label: "Trilhas", icon: Route },
  { href: "/app/ia", label: "IA", icon: Bot },
];

const caregiverNavigation = [
  // Acompanhamento descreve a rotina sem sugerir ranking, nota ou comparação.
  { href: "/app/evolucao", label: "Acompanhamento", icon: ClipboardList },
  { href: "/app/trilhas", label: "Gerir trilhas", icon: Route },
  { href: "/app/configuracoes", label: "Configurações", icon: Settings },
];

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mode, setMode] = useState<UseMode>("child");
  const [profileOpen, setProfileOpen] = useState(false);

  // Cada troca de tela começa no topo, mesmo se a página anterior estava rolada.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  // O modo escolhido é lembrado no aparelho, sem guardar nenhuma informação sensível.
  useEffect(() => {
    const saved = window.localStorage.getItem("caa-use-mode");
    // O próximo quadro do navegador atualiza a preferência sem criar uma renderização em cascata.
    const frame = window.requestAnimationFrame(() => {
      if (saved === "child" || saved === "caregiver") setMode(saved);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function changeMode(nextMode: UseMode) {
    setMode(nextMode);
    window.localStorage.setItem("caa-use-mode", nextMode);
    router.push(nextMode === "child" ? "/app/comunicar" : "/app/evolucao");
  }

  async function signOut() {
    if (hasSupabaseEnv) await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const navigation = mode === "child" ? childNavigation : caregiverNavigation;

  return (
    <div className={`platform platform--${mode}`}>
      <aside className="sidebar">
        <Logo />

        <div className="mode-switch" aria-label="Escolher ambiente">
          <button className={mode === "child" ? "is-active" : ""} onClick={() => changeMode("child")}>
            <Baby size={18} aria-hidden="true" /> Criança
          </button>
          <button className={mode === "caregiver" ? "is-active" : ""} onClick={() => changeMode("caregiver")}>
            <ShieldCheck size={18} aria-hidden="true" /> Responsável
          </button>
        </div>

        <nav className="main-nav" aria-label="Menu principal">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} className={active ? "main-nav__link is-active" : "main-nav__link"} aria-current={active ? "page" : undefined}>
                <Icon size={23} strokeWidth={2.5} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar__tip">
          <Lightbulb size={23} aria-hidden="true" />
          <strong>{mode === "child" ? "Dica do dia" : "Acompanhe com carinho"}</strong>
          <p>{mode === "child" ? "Toque nos cartões para formar uma frase." : "O progresso mostra padrões, não compara crianças."}</p>
        </div>

        <p className="sidebar__version">CAA • versão de apresentação</p>
      </aside>

      <div className="platform__content">
        <header className="topbar">
          <div className="topbar__mode">
            <span aria-hidden="true">{mode === "child" ? <Baby size={22} /> : <ShieldCheck size={22} />}</span>
            <div><small>Você está no</small><strong>Modo {mode === "child" ? "criança" : "responsável"}</strong></div>
          </div>

          <div className="profile-menu">
            <button className="profile-menu__trigger" onClick={() => setProfileOpen((current) => !current)} aria-expanded={profileOpen} aria-label="Abrir menu da família">
              <span className="avatar"><UserRound size={20} /></span>
              <span className="profile-menu__name"><strong>Família Silva</strong><small>{hasSupabaseEnv ? "Conta conectada" : "Demonstração"}</small></span>
              <ChevronDown size={18} aria-hidden="true" />
            </button>
            {profileOpen && (
              <div className="profile-menu__popover">
                <button onClick={() => router.push("/app/configuracoes")}><Settings size={18} /> Configurações</button>
                <button onClick={signOut}><LogOut size={18} /> Sair</button>
              </div>
            )}
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      <nav className="bottom-nav" aria-label="Menu móvel">
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} className={active ? "is-active" : ""} aria-current={active ? "page" : undefined}>
              <Icon size={24} aria-hidden="true" /><span>{label.replace("Gerir ", "")}</span>
            </Link>
          );
        })}
        <button onClick={() => changeMode(mode === "child" ? "caregiver" : "child")}>
          {mode === "child" ? <ShieldCheck size={24} /> : <UserRound size={24} />}
          <span>Trocar</span>
        </button>
      </nav>
    </div>
  );
}
