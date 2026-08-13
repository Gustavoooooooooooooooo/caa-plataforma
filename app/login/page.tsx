/** Tela de entrada do responsável ou educador. */

import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthLayout } from "@/components/auth/auth-layout";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return <AuthLayout centered><AuthCard mode="login" /></AuthLayout>;
}
