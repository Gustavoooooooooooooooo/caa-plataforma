/**
 * A rota inicial apenas encaminha a pessoa para o acesso.
 * Isso evita uma página vazia e mantém um único caminho de entrada no sistema.
 */

import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/login");
}

