/** Tela das trilhas de conhecimento previstas no DER e nos slides. */

import type { Metadata } from "next";
import { TrailLibrary } from "@/components/platform/trail-library";

export const metadata: Metadata = { title: "Trilhas" };

export default function TrailsPage() {
  return <TrailLibrary />;
}

