"use client";

import { Wrench } from "lucide-react";

/**
 * Barreira de erro: impede que uma falha inesperada deixe a tela totalmente branca.
 * O botão tenta renderizar novamente sem obrigar a pessoa a fechar o aplicativo.
 */

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="center-page">
      <section className="empty-state">
        <span className="empty-state__emoji" aria-hidden="true"><Wrench /></span>
        <h1>Algo não saiu como esperado</h1>
        <p>Seus dados continuam seguros. Tente abrir a tela mais uma vez.</p>
        <button className="button button--primary" onClick={reset}>Tentar novamente</button>
      </section>
    </main>
  );
}
