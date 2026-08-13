import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

// O ESLint funciona como um revisor automático: ele avisa quando o código pode
// causar erros, problemas de acessibilidade ou comportamentos difíceis de manter.
export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  globalIgnores([".next/**", "node_modules/**", "_pnpm-node_modules-incomplete/**", ".pnpm-store/**", "tmp/**", "research-drive/**"]),
]);
