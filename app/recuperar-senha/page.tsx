/** Tela que solicita o e-mail de recuperação de senha. */

import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthLayout } from "@/components/auth/auth-layout";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function ForgotPasswordPage() {
  return <AuthLayout centered><AuthCard mode="forgot" /></AuthLayout>;
}
