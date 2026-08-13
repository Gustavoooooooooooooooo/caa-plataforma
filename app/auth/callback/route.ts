/**
 * Ponto de retorno dos links de e-mail e do Google.
 * O código temporário é trocado por uma sessão e nunca aparece para a pessoa.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/app/comunicar";

  // Só aceitamos caminhos internos para impedir redirecionamento para sites maliciosos.
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/app/comunicar";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }

  return NextResponse.redirect(new URL("/login?erro=link-invalido", url.origin));
}

