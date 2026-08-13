# Escopo funcional do CAA

Este documento transforma o Drive do TCC em uma lista verificável. Ele serve para responder à pergunta da banca: “onde esta função foi prevista?”.

## Escopo vindo dos slides, protótipos e documentos

| Requisito aprovado | Implementação |
|---|---|
| Cadastro, login e recuperação | `/cadastro`, `/login`, `/recuperar-senha` e `/atualizar-senha` |
| Uso em celular e computador | Layout responsivo e manifesto instalável |
| Comunicação por imagens e palavras | Quadro de cartões em `/app/comunicar` |
| Formação progressiva de frases | Faixa “Minha frase”, na ordem dos toques |
| Reprodução da comunicação | Síntese de voz do aparelho |
| Categorias de PECS | Filtros Pessoas, Ações, Alimentos, Lugares e Sentimentos |
| Trilhas definidas pelo responsável | `/app/trilhas`, com visão de prática e gestão |
| Gestão do dicionário | Seção “Cartões da família” em `/app/evolucao` |
| Acompanhamento da rotina | Atividades recentes e observações textuais em `/app/evolucao`, sem gráficos, notas ou comparação |
| Configurações da plataforma | `/app/configuracoes` |
| Banco conforme DER oficial | Entidades centrais preservadas no novo DER |

## Única função nova solicitada pelo grupo

### Estudo guiado por IA

Rota: `/app/ia`.

O Guia CAA oferece perguntas simples, duas opções por vez, sugestões de cartões PECS e voz. Ele possui limites explícitos: não diagnostica, não recomenda tratamento, não substitui profissionais e orienta chamar um adulto em situações de risco.

Para atualizar os slides, sugerimos incluir uma tela depois de “Ferramentas” com o título **Estudo guiado com IA** e estes três pontos:

1. Prática individualizada com linguagem curta e visual.
2. Sugestões de sequências PECS para comunicação funcional.
3. Ambiente protegido, complementar ao acompanhamento adulto e profissional.

## Alteração aprovada após retorno profissional

O painel numérico e os gráficos foram retirados. A área do responsável agora apresenta acontecimentos recentes em linguagem direta e permite registrar observações da rotina. A tabela nova `caregiver_notes` deve ser incluída no DER e nos slides se o grupo mantiver essa função.

## Ideias analisadas, mas mantidas fora desta versão

Rotinas completas, histórias sociais, fórum, teleatendimento, marketplace e competição entre crianças aparecem como possibilidades em anotações iniciais, mas não fazem parte do conjunto final de slides. Não foram incluídas para evitar expansão de escopo.

## Perfis de uso

- **Criança/autista:** interação simples, alvos grandes, poucas abas, sem gráficos administrativos.
- **Responsável:** acompanha padrões, organiza vocabulário e trilhas e ajusta acessibilidade.
- **Educador:** pode usar a conta responsável na fase do TCC; um papel institucional separado fica para evolução futura, caso seja aprovado pelo professor.
