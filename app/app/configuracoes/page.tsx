/** Tela de perfil, acessibilidade e privacidade do responsável. */

import type { Metadata } from "next";
import { SettingsPanel } from "@/components/platform/settings-panel";

export const metadata: Metadata = { title: "Configurações" };

export default function SettingsPage() {
  return <SettingsPanel />;
}

