# DER atualizado do CAA

O desenho editável está em [DER-DESENHO.mmd](DER-DESENHO.mmd). O GitHub renderiza Mermaid e o arquivo pode ser exportado para imagem sem alterar o banco.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : possui
    PROFILES ||--o{ DEPENDENTS : cuida
    PROFILES ||--o{ CATEGORIES : personaliza
    CATEGORIES ||--o{ PECS_CARDS : organiza
    PROFILES ||--o{ LEARNING_TRAILS : cria
    LEARNING_TRAILS ||--o{ TRAIL_CARDS : contem
    PECS_CARDS ||--o{ TRAIL_CARDS : integra
    DEPENDENTS ||--o{ SENTENCES : comunica
    SENTENCES ||--o{ SENTENCE_ITEMS : possui
    PECS_CARDS ||--o{ SENTENCE_ITEMS : compoe
    DEPENDENTS ||--o{ COMMUNICATION_EVENTS : gera
    DEPENDENTS ||--o{ TRAIL_PROGRESS : realiza
    LEARNING_TRAILS ||--o{ TRAIL_PROGRESS : mede
    PROFILES ||--o{ CAREGIVER_NOTES : registra
    DEPENDENTS ||--o{ CAREGIVER_NOTES : contextualiza
    DEPENDENTS ||--o{ AI_CONVERSATIONS : estuda
    AI_CONVERSATIONS ||--o{ AI_MESSAGES : possui
```

## Correspondência com o DER oficial do Drive

| Entidade oficial | Entidade implementada | Observação |
|---|---|---|
| `USUARIO` | `auth.users` + `profiles` | Senha fica no Supabase Auth, nunca em uma tabela pública. |
| `DEPENDENTE_AUTISTA` | `dependents` | Nome neutro no código e relação direta com o responsável. |
| `CATEGORIA` | `categories` | Aceita categorias globais e personalizadas. |
| `CARTAO_PECS` | `pecs_cards` | Inclui texto de voz e URL de imagem. |
| `TRILHA_CONHECIMENTO` | `learning_trails` | Mantém autoria, nível e estado. |
| `HISTORICO_COMUNICACAO` | `communication_events` | Guarda eventos com data, contexto e metadados. |

## Relações complementares necessárias

Estas tabelas não inventam módulos novos; elas normalizam funções já presentes nos slides.

| Tabela | Por que é necessária |
|---|---|
| `trail_cards` | Uma trilha tem vários cartões e precisa guardar a ordem de apresentação. |
| `sentences` | Representa a frase concluída que aparece no histórico textual. |
| `sentence_items` | Registra quais cartões formaram a frase e em qual ordem. |
| `trail_progress` | Guarda etapa e conclusão por dependente sem exigir gráfico ou ranking. |
| `ai_conversations` | Separa cada sessão do novo estudo guiado por IA. |
| `ai_messages` | Mantém as mensagens de uma sessão para continuidade e auditoria do responsável. |
| `caregiver_notes` | Registra observações contextuais do responsável; é ampliação explícita do DER original. |

## Dicionário das tabelas

### `profiles`

Complementa o usuário autenticado com nome e tipo de perfil. A chave é o mesmo UUID de `auth.users`.

### `dependents`

Representa a criança vinculada ao responsável. Preferências de acessibilidade ficam em `preferences` como JSON simples para permitir novos ajustes sem alterar colunas toda vez.

### `categories` e `pecs_cards`

`owner_id` vazio significa conteúdo inicial do CAA; preenchido significa conteúdo particular daquela família. A imagem privada fica no bucket `pecs-assets`.

### `learning_trails` e `trail_cards`

A trilha descreve o objetivo. A tabela de ligação resolve a relação muitos-para-muitos e a coluna `position` mantém a sequência pedagógica.

### `sentences`, `sentence_items` e `communication_events`

Uma frase concluída guarda o texto pronto. Os itens preservam a composição PECS. O evento registra quando, onde e como a comunicação ocorreu, fornecendo dados ao painel.

### `trail_progress`

Possui uma linha por dependente e trilha. A restrição única impede dois progressos paralelos para a mesma combinação.

### `ai_conversations` e `ai_messages`

Isolam o histórico da nova IA por família e dependente. Não devem receber prontuário, diagnóstico ou dados clínicos desnecessários.

### `caregiver_notes`

Guarda anotações curtas da rotina, sempre vinculadas ao responsável e opcionalmente ao dependente. Não aceita nota, ranking ou diagnóstico. Esta tabela foi acrescentada após o retorno profissional que retirou dashboards e priorizou contexto qualitativo.

## Segurança e desempenho

- Todas as tabelas públicas têm RLS ativado.
- As políticas usam `(select auth.uid())` para calcular a identidade uma vez por consulta.
- Colunas de chaves estrangeiras e colunas usadas pelas políticas possuem índices.
- Datas usam `timestamptz` para respeitar fuso horário.
- Nomes SQL usam `snake_case` em minúsculas.
- A migration concede explicitamente apenas as permissões usadas pelo papel `authenticated`.
