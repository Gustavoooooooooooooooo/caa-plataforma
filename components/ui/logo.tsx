/**
 * Componente único para o logotipo oficial.
 * Usá-lo em todas as telas evita tamanhos ou arquivos diferentes por engano.
 */

import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  compact?: boolean;
  priority?: boolean;
};

export function Logo({ compact = false, priority = false }: LogoProps) {
  return (
    <Link className={compact ? "logo logo--compact" : "logo"} href="/app/comunicar" aria-label="CAA — início">
      <Image
        className="logo__image"
        src="/brand/logo-caa.png"
        width={64}
        height={64}
        alt="Logotipo colorido do CAA"
        priority={priority}
      />
      {!compact && (
        <span className="logo__text">
          <strong>CAA</strong>
          <small>Comunicar é incluir</small>
        </span>
      )}
    </Link>
  );
}

