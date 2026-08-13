import type { NextConfig } from "next";

// A configuração fica pequena de propósito: menos opções significam menos pontos
// de falha para o grupo explicar e manter durante o TCC.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;

