"use client";

/**
 * Formulário compartilhado pelas páginas de acesso, cadastro e recuperação.
 * Centralizar a lógica aqui evita repetir regras e mensagens em quatro arquivos.
 */

import { ArrowLeft, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { hasSupabaseEnv, siteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/ui/logo";

type AuthMode = "login" | "register" | "forgot" | "update";

const content: Record<AuthMode, { eyebrow: string; title: string; subtitle: string; button: string }> = {
  login: {
    eyebrow: "Que bom ter você aqui",
    title: "Entre na sua conta",
    subtitle: "Continue a comunicação e acompanhe cada conquista.",
    button: "Entrar",
  },
  register: {
    eyebrow: "Comece gratuitamente",
    title: "Crie sua conta",
    subtitle: "Leva menos de um minuto para preparar um espaço seguro.",
    button: "Criar conta",
  },
  forgot: {
    eyebrow: "Vamos resolver juntos",
    title: "Recupere sua senha",
    subtitle: "Enviaremos um link seguro para o seu e-mail.",
    button: "Enviar link",
  },
  update: {
    eyebrow: "Último passo",
    title: "Escolha uma nova senha",
    subtitle: "Use pelo menos oito caracteres para proteger a família.",
    button: "Salvar nova senha",
  },
};

export function AuthCard({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const copy = content[mode];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    if (!hasSupabaseEnv) {
      setIsError(true);
      setMessage("O banco ainda está no modo demonstração. Use o botão “Explorar a demonstração”.");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/app/comunicar");
        router.refresh();
      }

      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${siteUrl}/auth/callback`,
            data: { full_name: name },
          },
        });
        if (error) throw error;
        setMessage("Conta criada! Confira seu e-mail para confirmar o acesso.");
      }

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${siteUrl}/auth/callback?next=/atualizar-senha`,
        });
        if (error) throw error;
        setMessage("Link enviado. Confira também a caixa de spam.");
      }

      if (mode === "update") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage("Senha atualizada com sucesso.");
        window.setTimeout(() => router.push("/app/comunicar"), 900);
      }
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  async function signInWithGoogle() {
    if (!hasSupabaseEnv) {
      setIsError(true);
      setMessage("Conecte o Supabase antes de ativar o acesso com Google.");
      return;
    }

    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${siteUrl}/auth/callback` },
    });
  }

  const needsName = mode === "register";
  const needsEmail = mode !== "update";
  const needsPassword = mode === "login" || mode === "register" || mode === "update";

  return (
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="auth-card__logo"><Logo compact priority /></div>
      {mode !== "login" && (
        <Link className="auth-card__back" href={mode === "register" ? "/login" : "/login"}>
          <ArrowLeft size={18} aria-hidden="true" /> Voltar
        </Link>
      )}

      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 id="auth-title">{copy.title}</h1>
      <p className="auth-card__subtitle">{copy.subtitle}</p>

      <form onSubmit={handleSubmit} className="auth-form">
        {needsName && (
          <label className="field">
            <span>Nome do responsável</span>
            <span className="field__control">
              <UserRound size={20} aria-hidden="true" />
              <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Como podemos chamar você?" required />
            </span>
          </label>
        )}

        {needsEmail && (
          <label className="field">
            <span>E-mail</span>
            <span className="field__control">
              <Mail size={20} aria-hidden="true" />
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="nome@exemplo.com" required />
            </span>
          </label>
        )}

        {needsPassword && (
          <label className="field">
            <span>{mode === "update" ? "Nova senha" : "Senha"}</span>
            <span className="field__control">
              <LockKeyhole size={20} aria-hidden="true" />
              <input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="Mínimo de 8 caracteres" minLength={8} required />
              <button className="field__peek" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}>
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </span>
          </label>
        )}

        {mode === "login" && <Link className="text-link auth-form__forgot" href="/recuperar-senha">Esqueci minha senha</Link>}

        {message && <p className={isError ? "form-message form-message--error" : "form-message form-message--success"} role="status">{message}</p>}

        <button className="button button--primary button--wide" type="submit" disabled={loading}>
          {loading ? <><LoaderCircle className="spin" size={20} /> Aguarde...</> : copy.button}
        </button>
      </form>

      {(mode === "login" || mode === "register") && (
        <>
          <div className="auth-divider"><span>ou</span></div>
          <button className="button button--secondary button--wide" type="button" onClick={signInWithGoogle}>
            <span aria-hidden="true">G</span> Continuar com Google
          </button>
        </>
      )}

      {mode === "login" && (
        <>
          {!hasSupabaseEnv && <Link className="button button--demo button--wide" href="/app/comunicar">Explorar a demonstração</Link>}
          <p className="auth-card__footer">Ainda não tem uma conta? <Link className="text-link" href="/cadastro">Cadastre-se</Link></p>
        </>
      )}

      {mode === "register" && <p className="auth-card__footer">Já tem uma conta? <Link className="text-link" href="/login">Entrar</Link></p>}
    </section>
  );
}
