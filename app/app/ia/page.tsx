/** Nova área de estudo guiado solicitada pelo grupo. */

import type { Metadata } from "next";
import { AiStudy } from "@/components/platform/ai-study";

export const metadata: Metadata = { title: "Estudo com IA" };

export default function AiPage() {
  return <AiStudy />;
}

