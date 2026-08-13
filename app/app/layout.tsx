/** Layout compartilhado por todas as telas internas da plataforma. */

import { PlatformShell } from "@/components/platform/platform-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <PlatformShell>{children}</PlatformShell>;
}

