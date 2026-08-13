/**
 * Centraliza a leitura das variáveis do ambiente.
 * Pense neste arquivo como uma portaria: ele informa ao restante do sistema
 * quais serviços externos estão realmente configurados antes de tentar usá-los.
 */

export const hasSupabaseEnv = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

