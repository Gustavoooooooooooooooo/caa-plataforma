/** Painel de desempenho e gestão do dicionário mostrado ao responsável. */

import type { Metadata } from "next";
import { EvolutionDashboard } from "@/components/platform/evolution-dashboard";

export const metadata: Metadata = { title: "Evolução" };

export default function EvolutionPage() {
  return <EvolutionDashboard />;
}

