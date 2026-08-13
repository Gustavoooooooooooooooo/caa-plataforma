/** Página amigável exibida quando o endereço digitado não existe. */

import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="center-page">
      <section className="empty-state">
        <span className="empty-state__emoji" aria-hidden="true"><Compass /></span>
        <h1>Essa página não foi encontrada</h1>
        <p>Vamos voltar para um lugar conhecido?</p>
        <Link className="button button--primary" href="/app/comunicar">Ir para Comunicar</Link>
      </section>
    </main>
  );
}
