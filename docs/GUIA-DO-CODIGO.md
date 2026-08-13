# Como explicar o código na apresentação

## A comparação da casa

Pensem na plataforma como uma casa:

- `app/` é o mapa dos cômodos, isto é, as páginas e endereços.
- `components/` contém móveis reutilizáveis, como menu, cartão PECS e formulário.
- `lib/` guarda as ferramentas de bastidor, como a conexão com o banco.
- `public/` é o armário de arquivos que todos podem ver, como o logotipo.
- `supabase/` é a planta do cofre: tabelas e regras que separam os dados de cada família.

## Fluxo de uma frase

1. A lista de cartões é carregada.
2. Cada toque adiciona um cartão ao estado `selected`.
3. A tela redesenha a faixa “Minha frase” na ordem escolhida.
4. “Falar frase” junta os nomes e chama `speechSynthesis`, a voz do próprio aparelho.
5. Com o banco conectado, concluir também cria um evento no histórico.

## Fluxo da IA

1. A criança escolhe uma sugestão ou escreve uma frase curta.
2. O navegador envia somente aquela mensagem para `/api/ia`.
3. O servidor adiciona as regras de segurança e chama o Vercel AI Gateway.
4. A resposta curta volta para a tela e pode ser lida em voz alta.
5. A credencial nunca chega ao navegador.

## Fluxo de privacidade

O Supabase Auth identifica o responsável. As políticas RLS comparam esse identificador com o `guardian_id` de cada registro. Mesmo que alguém tente consultar a API fora da tela, o próprio banco recusa as linhas de outra família.

## Frase curta para justificar a tecnologia

“Escolhemos Next.js porque um único projeto responsivo atende celular e computador; Supabase porque reúne autenticação, Postgres e segurança por linha; e TypeScript porque antecipa erros e facilita a manutenção pelo grupo.”

