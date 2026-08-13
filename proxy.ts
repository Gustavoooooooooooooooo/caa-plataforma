/**
 * O Next.js chama este arquivo antes das rotas listadas no matcher.
 * Arquivos estáticos são ignorados para que imagens e estilos carreguem mais rápido.
 */

import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

