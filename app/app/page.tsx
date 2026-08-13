/** A raiz interna abre diretamente a principal ferramenta aprovada nos slides. */

import { redirect } from "next/navigation";

export default function AppIndexPage() {
  redirect("/app/comunicar");
}

