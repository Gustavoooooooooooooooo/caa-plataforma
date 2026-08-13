# CAA — Comunicação Aumentativa e Alternativa

Plataforma web responsiva criada para o TCC do grupo CAA. O núcleo segue o material aprovado nos slides: autenticação, quadro PECS, formação progressiva de frases, trilhas de conhecimento, dicionário personalizado e acompanhamento de evolução. A aba **IA** é a única funcionalidade nova solicitada depois da apresentação.

> O CAA apoia comunicação e aprendizagem. Ele não diagnostica, não promete tratamento e não substitui profissionais de saúde ou educação.

## Tecnologias escolhidas

- **Next.js 16 + React 19:** um único código funciona em celular, tablet e computador.
- **TypeScript:** aponta erros antes da aplicação chegar ao usuário.
- **Supabase:** autenticação, banco Postgres, políticas de privacidade e armazenamento das imagens PECS.
- **Vercel AI Gateway + AI SDK:** tutor de IA executado no servidor, sem expor credenciais no navegador.
- **CSS próprio:** reproduz a identidade do CAA e a linguagem amigável inspirada no guideline do Duolingo sem copiar sua marca.

As versões foram fixadas no `package.json`. Isso evita que um integrante instale versões diferentes na véspera da banca.

## O que já funciona

- Login, cadastro, recuperação e atualização de senha preparados para Supabase.
- Modo demonstração quando o banco ainda não está conectado.
- Ambiente da criança separado do ambiente do responsável.
- Quadro PECS com busca, categorias, frases rápidas, remoção e leitura em voz alta.
- Trilhas com progresso, passos praticáveis e tela de conclusão.
- Acompanhamento textual com atividades recentes, observações da rotina e vocabulário personalizável, sem ranking ou gráficos.
- Tutor de IA com escolhas prontas, respostas curtas, PECS em texto e leitura em voz alta.
- Preferências de cartão maior, alto contraste e redução de movimento.
- Layout responsivo, navegação móvel e manifesto instalável (PWA).

## Rodar no computador

Pré-requisito: Node.js 22 ou mais recente e pnpm.

```bash
pnpm install
copy .env.example .env.local
pnpm dev
```

Abra `http://localhost:3000`. Sem variáveis externas, use **Explorar a demonstração** na tela de login.

Antes de enviar qualquer mudança:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Conectar os serviços

Copie `.env.example` para `.env.local` e preencha:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
AI_GATEWAY_API_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Nunca coloque `service_role`, senha do banco ou outro segredo em variável iniciada por `NEXT_PUBLIC_`.

O guia completo está em [docs/CONFIGURACAO.md](docs/CONFIGURACAO.md). O modelo do banco e a justificativa das novas relações estão em [docs/DER.md](docs/DER.md).

## Organização dos arquivos

```text
app/                  páginas, estilos e API da IA
components/auth/      formulários de autenticação
components/platform/  ferramentas da criança e do responsável
components/ui/        elementos visuais compartilhados
lib/                  dados demonstrativos e clientes Supabase
public/brand/         logotipos oficiais
supabase/migrations/  estrutura versionada do banco
docs/                 DER, escopo e guias para o grupo
```

Cada arquivo de código começa com um comentário que resume sua responsabilidade. Blocos com decisões importantes recebem comentários próximos da lógica.

## Decisão de experiência

O protótipo original colocava ferramentas da criança e relatórios do adulto no mesmo menu. Para reduzir confusão sem retirar nenhuma tela, a aplicação usa dois ambientes:

- **Modo criança:** Comunicar, Trilhas e IA.
- **Modo responsável:** Acompanhamento, gestão das trilhas e Configurações.

Essa separação é uma decisão de navegação, não uma função nova fora do escopo.
