/** Página principal do PECS, baseada no protótipo e nos slides do TCC. */

import type { Metadata } from "next";
import { CommunicationBoard } from "@/components/platform/communication-board";

export const metadata: Metadata = { title: "Comunicar" };

export default function CommunicatePage() {
  return <CommunicationBoard />;
}

