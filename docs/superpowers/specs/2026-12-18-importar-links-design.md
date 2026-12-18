# Importar links por CSV ou Excel — design

Data: 18/12/2026 · Branch: `feat/importar-links`

## Intenção

Hoje cada link é cadastrado um a um. A usuária quer cadastrar (e atualizar) vários links de uma vez a partir de uma planilha, revisando tudo antes de gravar. Uma planilha exportada pela própria tela de Links deve poder voltar como importação (ida e volta).

## Objetivos

- Botão **Importar** na tela `/links`, ao lado de "Exportar".
- Download de um **modelo** com as colunas `titulo`, `slug`, `destino`, `tags`, `expira`, em CSV e em Excel.
- Ao escolher o arquivo, abrir a página **`/links/importar`** com a prévia de **todos** os registros.
- Na prévia:
  - **Slug normalizado** automaticamente: minúsculas, espaço → `-`, sem acentos.
  - **Slugs que já existem no banco** marcados, com escolha por linha: **Atualizar o link existente**, **Trocar o slug** (cria link novo) ou **Ignorar**. (Decisão da usuária: opção A.)
  - **Tags que não existem** identificadas, com sugestão de cadastro.
  - **Expira** opcional, formato `dd/mm/aaaa hh:mm`.
- Ao confirmar, relatório: criados, atualizados, ignorados e com erro (com o motivo).

## Não objetivos

- Importar QR Codes, cliques ou data de criação.
- Agendar importações ou importar por URL.
- Desfazer uma importação depois de confirmada.

## Anti-objetivos (seria falha mesmo funcionando)

- Gravar qualquer coisa antes da confirmação explícita.
- Sobrescrever um link existente sem a pessoa ter escolhido "Atualizar" naquela linha.
- Criar tag duplicada por diferença de maiúsculas/acentos ("vendas" vs "Vendas").

## Restrições do projeto

- Next.js 16.5 App Router, Supabase sem login (RLS pública), textos em pt-BR.
- Regras do banco: `slug` 3–32, `^[a-z0-9]+(?:-[a-z0-9]+)*$`, único; `title` 1–120; `destination_url` `https?://` até 2048; tag `name` 1–64, único. Validações em `lib/validations/link.ts` (`createLinkSchema`, `customSlugSchema`) devem ser reaproveitadas.
- Atualizar link substitui as tags (mesmo padrão de `app/actions/update-link.ts`).
- Tags comparadas ignorando maiúsculas (padrão de `findTagWithSameName` em `app/actions/manage-tags.ts`).
- Sem migration: as políticas de insert/update de links, tags e link_tags já existem.
- Limite de corpo das Server Actions do Next (1 MB padrão): 1.000 linhas cabem.

## Abordagens consideradas

1. **Ler no navegador + prévia em página própria (`/links/importar`)** — escolhida. Prévia instantânea, espaço para uma tabela editável grande, arquivo não sai do computador; servidor só consulta slugs/tags e grava na confirmação.
2. Enviar o arquivo ao servidor para ler: limite de 4,5 MB, ida e volta a cada ajuste, sem ganho real.
3. Prévia em modal: apertado para centenas de linhas editáveis, principalmente no celular.

## Como funciona

### Entrada (tela `/links`)

Botão **Importar** (outline, ícone de upload) abre um menu:

- **Escolher arquivo (CSV ou Excel)…** → seletor de arquivo (`.csv`, `.xlsx`).
- **Baixar modelo CSV** e **Baixar modelo Excel**.

Ao escolher o arquivo: lê no navegador, guarda o rascunho em `sessionStorage` e navega para `/links/importar`. Arquivo ilegível, vazio, sem as colunas obrigatórias ou com mais de **1.000 linhas** → toast de erro e fica na tela de Links.

Abrir `/links/importar` sem rascunho mostra a mesma escolha de arquivo e os modelos.

### Modelo

Colunas na ordem `titulo;slug;destino;tags;expira` com **uma linha de exemplo** (`Link de exemplo;link-exemplo;https://exemplo.com;Marketing;31/12/2030 18:00`). CSV no mesmo padrão da exportação (BOM, `;`, CRLF). Excel com cabeçalho em negrito.

### Leitura do arquivo

- CSV: detectar separador (`;` ou `,`) pela linha de cabeçalho; aceitar aspas e BOM.
- CSV não UTF-8: tenta Windows-1252 e MacRoman (Excel para Mac) e fica com o que tiver mais acentos do português.
- Excel: primeira planilha, via `read-excel-file` (dependência nova). Datas podem vir como célula de data.
- Cabeçalhos reconhecidos sem diferenciar maiúsculas/acentos/espaços. Aceitar também os da exportação: `Título`, `Slug`, `Destino`, `Tags`, `Expira em`. Colunas desconhecidas (ex.: `Link curto`, `Status`, `Criado em`) são ignoradas.
- Obrigatórias: `titulo` e `destino`. `slug`, `tags`, `expira` opcionais.
- Linhas totalmente vazias são descartadas.

### Normalização por linha

- **Slug**: minúsculas; remover acentos (NFD); espaços e `_` → `-`; remover o que não for `a-z0-9-`; juntar hífens repetidos; tirar hífens das pontas; cortar em 32. Slug vazio → gerado a partir do título com a mesma regra. Mostrar o original quando mudou ("link 1 → link-1").
- **Destino**: mesma normalização do cadastro (aceita sem `https://`).
- **Tags**: separadas por vírgula; espaços aparados; repetidas na mesma linha removidas; casadas com as existentes **sem diferenciar maiúsculas nem acentos** (usa o nome já cadastrado; só na importação, o cadastro de tags não muda). Máximo de 20 tags por link (regra do schema).
- **Expira**: `dd/mm/aaaa hh:mm` no fuso do navegador. O texto **"Sem expiração"** (como na exportação) = sem data. Vazio = sem expiração em link novo; mantém o valor atual em link existente. Data no passado: erro em link novo; em link existente, aceita se for igual à data já gravada (para a ida e volta da exportação funcionar), senão erro.

### Página `/links/importar`

Cabeçalho: nome do arquivo, total de linhas, botões **Cancelar** (volta a `/links`, apaga o rascunho) e **Importar N links**.

Resumo em chips clicáveis que filtram a tabela: Novos · Atualizar · Slug já existe (pendente) · Com erro · Ignorados.

**Painel de tags novas** (quando houver): lista das tags que não existem, cada uma com checkbox "Cadastrar" marcado por padrão e quantas linhas usam. Desmarcar = a tag é retirada dessas linhas.

**Tabela** (uma linha por registro), com edição na própria célula de título, slug, destino, tags e expira:

| Situação                                              | Título | Slug | Destino | Tags                     | Expira | Ação               |
| ----------------------------------------------------- | ------ | ---- | ------- | ------------------------ | ------ | ------------------ |
| ● Novo / Atualizar / Slug já existe / Erro / Ignorado |        |      |         | chips (novas destacadas) |        | menu para conflito |

- Erros aparecem na própria linha (mensagem curta) e somem quando corrigidos.
- **Slug já existe no banco**: menu com Atualizar o link existente · Trocar o slug · Ignorar. Sem escolha, fica **pendente**.
  - Atualizar mostra abaixo o destino atual ("hoje: https://…") para conferência.
  - Trocar o slug foca o campo de slug; ao digitar um livre vira "Novo".
- **Slug repetido no próprio arquivo**: a 2ª ocorrência em diante fica com erro até trocar ou ignorar.
- Qualquer linha pode ser ignorada manualmente.
- Botão **Atualizar todos os existentes (N)** marca Atualizar em todas as linhas com slug já existente.
- Alterações salvas no rascunho (`sessionStorage`): recarregar não perde o trabalho.

Verificação no servidor (server action de leitura): ao abrir a prévia e após editar slugs (debounce), consultar quais slugs já existem (com id, título e destino atuais) e quais tags já existem.

### Confirmação

- Linhas **pendentes** ou **com erro** não são importadas. Se houver, confirmar com aviso ("3 linhas com slug já existente sem escolha e 2 com erro não serão importadas").
- Server action `importLinks` recebe: tags a criar + linhas (criar/atualizar com `linkId`). O servidor **revalida tudo** com os mesmos schemas, cria as tags (ignorando as que já existirem por nome), depois cria/atualiza cada link e substitui as tags dos atualizados.
- Não é transacional: cada linha tem seu resultado. Se um slug ficar ocupado entre a prévia e a confirmação, a linha volta como erro "Slug indisponível".
- Resultado na mesma página: totais e lista dos erros; botões **Ver links** e **Importar outro arquivo**. Rascunho apagado. `revalidatePath("/links")` e dashboard.

### Regras ao atualizar link existente

Título, destino, tags e expira vêm do arquivo. **Célula vazia de título, tags ou expira mantém o valor atual** do link (decisão da usuária). Para remover a expiração, escrever "Sem expiração". Remover todas as tags não é possível pela importação (faz-se na tela de Links). O slug não muda. A revalidação no servidor para linhas de atualização usa um caminho próprio (o `createLinkSchema` recusa datas passadas).

## Decisões minhas (a usuária pode corrigir)

- Várias tags separadas por vírgula.
- Limite de 1.000 linhas por arquivo.
- Modelo com 1 linha de exemplo, em CSV e Excel.
- Slug vazio é gerado a partir do título.
- Tags casadas ignorando maiúsculas e acentos (só na importação).
- "Sem expiração" na coluna expira = sem data.
- Data passada aceita em link existente quando igual à atual.
- Data de expiração no passado = erro na linha.
- Linhas com erro/pendentes são puladas (com aviso), em vez de bloquear a importação inteira.

## Deixado para quem constrói

- Estrutura de componentes e arquivos (sugestão: `lib/links/import/*` para leitura/normalização, `app/actions/import-links.ts`, `components/links/import/*`).
- Tamanho dos lotes de gravação e indicador de progresso.
- Virtualização da tabela, se 1.000 linhas ficarem lentas.
