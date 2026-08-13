/**
 * Renova o cookie de autenticação antes que uma página protegida seja aberta.
 * getClaims também valida o token, em vez de confiar cegamente no cookie recebido.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Sem credenciais, o modo de demonstração continua acessível para a banca.
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims);
  const protectedRoute = request.nextUrl.pathname.startsWith("/app");
  const authRoute = ["/login", "/cadastro"].includes(request.nextUrl.pathname);

  // Quando o banco estiver conectado, páginas privadas exigem uma sessão válida.
  if (protectedRoute && !loggedIn) {
    const target = request.nextUrl.clone();
    target.pathname = "/login";
    target.searchParams.set("aviso", "entre-para-continuar");
    return NextResponse.redirect(target);
  }

  if (authRoute && loggedIn) {
    const target = request.nextUrl.clone();
    target.pathname = "/app/comunicar";
    target.search = "";
    return NextResponse.redirect(target);
  }

  return response;
}

