/** Tela aberta pelo link do e-mail para definir a nova senha. */

import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthLayout } from "@/components/auth/auth-layout";

export const metadata: Metadata = { title: "Nova senha" };

export default function UpdatePasswordPage() {
  return <AuthLayout centered><AuthCard mode="update" /></AuthLayout>;
}
