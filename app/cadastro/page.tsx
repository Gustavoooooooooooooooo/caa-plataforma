/** Tela que cria uma nova conta de responsável. */

import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthLayout } from "@/components/auth/auth-layout";

export const metadata: Metadata = { title: "Cadastro" };

export default function RegisterPage() {
  return <AuthLayout><AuthCard mode="register" /></AuthLayout>;
}

