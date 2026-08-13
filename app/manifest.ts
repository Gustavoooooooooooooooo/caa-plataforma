/**
 * O manifesto permite instalar o CAA na tela inicial do celular como um app.
 * A aplicação continua sendo um site, mas abre com aparência mais próxima de aplicativo.
 */

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CAA — Comunicação Aumentativa e Alternativa",
    short_name: "CAA",
    description: "Comunicação por PECS, trilhas e estudo guiado.",
    start_url: "/app/comunicar",
    display: "standalone",
    background_color: "#f7fbff",
    theme_color: "#55c68a",
    lang: "pt-BR",
    icons: [
      {
        src: "/brand/logo-caa.png",
        sizes: "any",
        type: "image/png",
      },
    ],
  };
}
