# Guia de configuração e publicação

## 1. Supabase

1. Crie um projeto novo chamado `CAA` em uma organização autorizada pelo grupo.
2. Aplique a migration localizada em `supabase/migrations`.
3. Em **Authentication → URL Configuration**, informe a URL da Vercel e, no desenvolvimento, `http://localhost:3000/auth/callback`.
4. Copie a **Project URL** e a chave **Publishable** para `.env.local`.
5. Para login Google, ative o provedor e cadastre as credenciais OAuth. Esse passo depende de uma conta Google Cloud do grupo.
6. Crie ou confirme o bucket `pecs-assets`. A migration já prepara as políticas para cada responsável.
7. Depois da migration, verifique os avisos de segurança e desempenho do Supabase.

O banco usa RLS (Row Level Security). Em termos simples, o Postgres confere a identidade em cada linha e não depende apenas do botão ou da tela esconder os dados.

## 2. Imagens PECS

Os emojis atuais são conteúdo de demonstração livre do próprio sistema. Para a versão final, o grupo deve fornecer um conjunto com direito de uso comprovado.

Formato recomendado:

- PNG ou WebP com fundo branco ou transparente.
- Figura central, sem cenário poluído.
- Nome curto e consistente: `agua.webp`, `banheiro.webp`, `mae.webp`.
- Uma planilha com palavra, categoria, autoria/licença e arquivo.

Evitem copiar cartões PECS comerciais sem licença. Se enviarem uma pasta organizada, basta substituir os emojis pelas URLs do Supabase Storage; o banco já possui os campos necessários.

## 3. Tutor de IA

Na Vercel, ative o AI Gateway no projeto. Em produção, a integração usa o token OIDC da própria Vercel. Para desenvolvimento local, gere `AI_GATEWAY_API_KEY` e coloque somente no `.env.local`.

Definam limite de gastos e alertas antes da apresentação pública. Sem chave, a tela continua funcional com respostas demonstrativas previsíveis; isso garante que a banca não fique dependente da internet.

## 4. Vercel

1. Importe o repositório do GitHub.
2. Configure as quatro variáveis de `.env.example`.
3. Faça o primeiro deploy e teste todas as rotas.
4. Só depois conecte um domínio próprio.

Um endereço `*.vercel.app` é gerado gratuitamente. Um domínio como `caa.com.br` precisa estar disponível, ser comprado pelo grupo e configurado por quem possui a conta do registro; o projeto não compra domínios automaticamente.

## 5. Checklist antes da banca

- Criar duas contas de teste e confirmar que uma não vê dados da outra.
- Testar celular real, tablet e notebook.
- Abrir a demonstração com a internet desligada e confirmar as telas principais.
- Testar volume e voz em português no aparelho da apresentação.
- Conferir contraste, foco por teclado e botões de pelo menos 44 pixels.
- Levar vídeo curto ou capturas como plano B.
- Nunca usar dados clínicos reais na demonstração.

