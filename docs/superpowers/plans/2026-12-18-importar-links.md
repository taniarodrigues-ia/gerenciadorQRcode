# Importar links por CSV ou Excel — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Botão Importar em `/links` que lê CSV/XLSX no navegador, mostra prévia editável em `/links/importar` (slugs normalizados, conflitos com links existentes, tags novas) e grava só após confirmação.

**Architecture:** Leitura, normalização e avaliação das linhas são funções puras em `lib/links/import/*` (testadas com Vitest). O rascunho vive em `sessionStorage`. Duas server actions: `lookupImportData` (consulta slugs/tags existentes) e `importLinks` (revalida e grava). Modelos baixados por uma rota GET.

**Tech Stack:** Next.js 16.5 App Router, React 19.3, TypeScript, Supabase, Zod, `write-excel-file` (já instalado), `read-excel-file` (novo), Vitest (novo, só dev).

**Spec:** `docs/superpowers/specs/2026-12-18-importar-links-design.md`

## Global Constraints

- Textos da interface, mensagens de erro e commits em português (pt-BR).
- Antes de escrever código Next.js, ler o guia relevante em `node_modules/next/dist/docs/` (regra do `AGENTS.md`).
- Colunas do modelo, nesta ordem: `titulo`, `slug`, `destino`, `tags`, `expira`.
- Formato de data: `dd/mm/aaaa hh:mm` (aceitar também `dd/mm/aaaa, hh:mm`), fuso do navegador. Texto `Sem expiração` = sem data.
- Slug: 3–32 caracteres, `^[a-z0-9]+(?:-[a-z0-9]+)*$` (reusar `customSlugSchema`). Título 1–120. Destino até 2048, normalizado como no cadastro. Tag 1–64. Máx. 20 tags por link.
- Máximo de **1.000 linhas** por arquivo.
- Tags separadas por vírgula; comparação ignorando maiúsculas **e acentos** (só na importação).
- Atualização: célula vazia de tags/expira **mantém** o valor atual; slug não muda; tags informadas substituem as atuais.
- Data no passado: erro em link novo; em link existente, aceita se igual (ao minuto) à data já gravada.
- Nenhuma gravação antes do clique em confirmar. Sem migration.
- lint-staged roda eslint e prettier no commit; regra `react-hooks/set-state-in-effect` ativa (não chamar setState síncrono em efeitos).

## Review Focus

1. CSV salvo pelo Excel em português vem em Windows-1252 sem BOM → acentos devem sair certos (Task 1: `decodeCsvBytes`).
2. Célula de data/número no Excel (data real, slug `123` numérico) → vira o texto certo, sem deslocar o horário (Task 2: `excelCellToText`).
3. Arquivo exportado pela própria tela (cabeçalhos `Título`, `Link curto`, `Expira em`, `Sem expiração`, links expirados) → importa de volta sem erro (Tasks 1, 3).
4. Campo CSV entre aspas contendo `;`, `,` ou quebra de linha → uma célula só (Task 1).
5. Título vazio, slug que vira menos de 3 caracteres, ou slug vazio sem título → erro na linha, nunca exceção (Task 3).

---

### Task 1: Vitest + leitura de CSV e cabeçalhos

**Files:**

- Modify: `package.json` (devDependency `vitest`, script `"test": "vitest run"`)
- Create: `vitest.config.ts` (alias `@` → raiz, `environment: "node"`)
- Create: `lib/links/import/types.ts`
- Create: `lib/links/import/columns.ts`
- Create: `lib/links/import/parse-csv.ts`
- Test: `lib/links/import/__tests__/parse-csv.test.ts`, `lib/links/import/__tests__/columns.test.ts`

**Interfaces:**

- Produces (`types.ts`):
  ```ts
  export type ImportColumnId =
    "titulo" | "slug" | "destino" | "tags" | "expira";
  export type RawImportRecord = { line: number } & Record<
    ImportColumnId,
    string
  >; // line = nº da linha no arquivo (cabeçalho = 1)
  export type ImportTableResult =
    { ok: true; records: RawImportRecord[] } | { ok: false; message: string };
  ```
- Produces (`columns.ts`): `IMPORT_COLUMNS: readonly ImportColumnId[]`, `IMPORT_MAX_ROWS = 1000`, `matchImportHeader(raw: string): ImportColumnId | null`, `tableToRecords(table: string[][]): ImportTableResult`.
- Produces (`parse-csv.ts`): `decodeCsvBytes(bytes: Uint8Array): string`, `parseCsv(text: string): string[][]`.

- [ ] **Step 1: Instalar Vitest e criar config**

Run: `npm i -D vitest` e adicionar o script `test`. Expected: `npx vitest run` → "No test files found".

- [ ] **Step 2: Escrever testes que falham**

`parse-csv.test.ts`:

- `parseCsv("a;b\r\n1;2\r\n")` → `[["a","b"],["1","2"]]`
- `parseCsv("a,b\n1,2")` → `[["a","b"],["1","2"]]` (detecta vírgula pelo cabeçalho)
- `parseCsv('t;tags\nX;"Vendas, Promoção"\n')` → `[["t","tags"],["X","Vendas, Promoção"]]`
- `parseCsv('t;d\n"linha\nquebrada";"a;b"')` → `[["t","d"],["linha\nquebrada","a;b"]]`
- `parseCsv('t\n"diz ""oi"""')` → `[["t"],['diz "oi"']]`
- BOM inicial removido: `parseCsv("﻿titulo;slug")[0][0]` → `"titulo"`
- `decodeCsvBytes(new TextEncoder().encode("Promoção"))` → `"Promoção"`
- `decodeCsvBytes(Uint8Array.from([0x50,0x72,0x6f,0x6d,0x6f,0xe7,0xe3,0x6f]))` → `"Promoção"` (Windows-1252)

`columns.test.ts`:

- `matchImportHeader("Título")`, `("titulo")`, `(" TITULO ")` → `"titulo"`
- `matchImportHeader("Expira em")`, `("expira")` → `"expira"`; `("Destino")` → `"destino"`
- `matchImportHeader("Link curto")`, `("Status")`, `("Criado em")` → `null`
- `tableToRecords([["titulo","destino"],["A","x.com"],["",""]])` → ok, 1 registro `{line:2,titulo:"A",destino:"x.com",slug:"",tags:"",expira:""}` (linha vazia descartada)
- sem coluna `destino` → `{ ok:false, message:"O arquivo precisa ter as colunas titulo e destino." }`
- tabela vazia ou só cabeçalho → `{ ok:false, message:"O arquivo não tem nenhuma linha para importar." }`
- 1.001 linhas de dados → `{ ok:false, message:"O arquivo tem 1001 linhas. O limite é 1000 por importação." }`

- [ ] **Step 3: Rodar e ver falhar**

Run: `npx vitest run lib/links/import` · Expected: FAIL (módulos não existem).

- [ ] **Step 4: Implementar**

`decodeCsvBytes`: `new TextDecoder("utf-8", { fatal: true })`; se lançar, `new TextDecoder("windows-1252")`. `parseCsv`: parser de estado (aspas, `""`, CR/LF); separador = `;` se a 1ª linha (fora de aspas) tem mais `;` que `,`, senão `,`. `matchImportHeader`: remove acentos (NFD + `\p{Diacritic}`), minúsculas, tira espaços; mapa `titulo`, `slug`, `destino`, `tags`, `expira`, `expiraem` → id. Células com `.trim()`.

- [ ] **Step 5: Rodar e ver passar** — `npx vitest run lib/links/import` · Expected: PASS.

- [ ] **Step 6: Commit** — `git commit -m "feat: leitura de CSV e cabeçalhos para importação de links"`

---

### Task 2: Leitura de arquivo (CSV/XLSX) no navegador

**Files:**

- Modify: `package.json` (dependency `read-excel-file`)
- Create: `lib/links/import/excel-cell.ts`
- Create: `lib/links/import/read-import-file.ts`
- Test: `lib/links/import/__tests__/excel-cell.test.ts`

**Interfaces:**

- Consumes: `decodeCsvBytes`, `parseCsv`, `tableToRecords`, `ImportTableResult` (Task 1).
- Produces: `excelCellToText(cell: unknown): string`; `readImportFile(file: File): Promise<ImportTableResult>` (só no cliente).

- [ ] **Step 1: Testes que falham** (`excel-cell.test.ts`)
- `excelCellToText(new Date(Date.UTC(2026, 11, 31, 18, 0)))` → `"31/12/2026 18:00"` (read-excel-file entrega o horário de parede como UTC; usar getters UTC)
- `excelCellToText(123)` → `"123"`; `excelCellToText(null)` → `""`; `excelCellToText(true)` → `"true"`; `excelCellToText("  a ")` → `"a"`

- [ ] **Step 2: Rodar e ver falhar** — `npx vitest run lib/links/import/__tests__/excel-cell.test.ts` · FAIL.

- [ ] **Step 3: Implementar**

`npm i read-excel-file`. `readImportFile`: extensão `.csv` → `decodeCsvBytes(new Uint8Array(await file.arrayBuffer()))` → `parseCsv` → `tableToRecords`; `.xlsx` → `readXlsxFile(file)` (import de `read-excel-file`, 1ª planilha) → mapear células com `excelCellToText` → `tableToRecords`. Outra extensão → `{ ok:false, message:"Use um arquivo .csv ou .xlsx." }`. Erro de leitura → `{ ok:false, message:"Não foi possível ler o arquivo." }`.

- [ ] **Step 4: Rodar e ver passar** — PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat: leitura de arquivos CSV e Excel no navegador"`

---

### Task 3: Normalização e avaliação das linhas

**Files:**

- Modify: `lib/validations/link.ts` (exportar `normalizeDestinationUrl`, sem mudar o comportamento)
- Create: `lib/links/import/normalize.ts`
- Create: `lib/links/import/evaluate-rows.ts`
- Modify: `lib/links/import/types.ts`
- Test: `lib/links/import/__tests__/normalize.test.ts`, `lib/links/import/__tests__/evaluate-rows.test.ts`

**Interfaces:**

- Consumes: `RawImportRecord` (Task 1), `customSlugSchema`, `normalizeDestinationUrl`.
- Produces (`types.ts`):
  ```ts
  export type ImportRow = {
    id: string; // `l${line}`
    line: number;
    title: string;
    slug: string; // já normalizado
    originalSlug: string; // como veio no arquivo
    destination: string; // como digitado
    tags: string[]; // nomes, sem repetidos
    expira: string; // texto
    updateConfirmed: boolean; // escolheu "Atualizar" num conflito
    ignored: boolean;
  };
  export type ExistingLinkInfo = {
    id: string;
    title: string;
    destinationUrl: string;
    expiresAt: string | null;
  };
  export type ImportLookup = {
    existingBySlug: Record<string, ExistingLinkInfo>;
    tags: { id: string; name: string }[];
  };
  export type ParsedExpiry =
    | { kind: "empty" }
    | { kind: "none" }
    | { kind: "date"; iso: string }
    | { kind: "invalid" };
  export type ImportRowStatus =
    "new" | "update" | "conflict" | "error" | "ignored";
  export type EvaluatedImportRow = ImportRow & {
    status: ImportRowStatus;
    errors: string[];
    existing: ExistingLinkInfo | null;
    resolvedTags: { name: string; isNew: boolean }[]; // tags novas desmarcadas já removidas
    expiry: ParsedExpiry;
  };
  export type ImportDraft = {
    fileName: string;
    rows: ImportRow[];
    tagDecisions: Record<string, boolean>;
  }; // chave = tagMatchKey
  ```
- Produces (`normalize.ts`): `normalizeImportSlug(raw: string): string`, `tagMatchKey(name: string): string`, `splitImportTags(raw: string): string[]`, `parseImportExpiry(raw: string): ParsedExpiry`, `recordsToImportRows(records: RawImportRecord[]): ImportRow[]`.
- Produces (`evaluate-rows.ts`): `evaluateImportRows(rows: ImportRow[], lookup: ImportLookup | null, tagDecisions: Record<string, boolean>, now: Date): EvaluatedImportRow[]`, `collectNewTags(rows: ImportRow[], lookup: ImportLookup | null): { key: string; name: string; rowCount: number }[]`.

- [ ] **Step 1: Testes que falham — `normalize.test.ts`**
- `normalizeImportSlug("Link 1")` → `"link-1"`; `("Promoção Verão")` → `"promocao-verao"`; `("  a__b--c  ")` → `"a-b-c"`; `("Olá!! Mundo?")` → `"ola-mundo"`; 40 letras `a` → 32 caracteres; `("--x--")` → `"x"`
- `tagMatchKey("PROMOÇÃO ")` === `tagMatchKey("promocao")`
- `splitImportTags("Vendas, Promoção, vendas,")` → `["Vendas","Promoção"]`; `("")` → `[]`
- `parseImportExpiry("")` → `{kind:"empty"}`; `("Sem expiração")` e `("sem expiracao")` → `{kind:"none"}`; `("31/12/2026 18:00")` → `{kind:"date", iso: new Date(2026,11,31,18,0).toISOString()}`; `("31/12/2026, 18:00")` → mesma data; `("31/02/2026 10:00")`, `("2026-12-31")`, `("31/12/2026 25:00")` → `{kind:"invalid"}`
- `recordsToImportRows([{line:2,titulo:"Sem slug aqui",slug:"",destino:"x.com",tags:"",expira:""}])[0].slug` → `"sem-slug-aqui"`, `originalSlug` → `""`

- [ ] **Step 2: Testes que falham — `evaluate-rows.test.ts`** (`now = new Date(2026,11,18,12,0)`; helper `row(partial)` com padrões válidos)
- linha válida sem lookup → `status:"new"`, `errors:[]`
- `title:""` → `status:"error"`, erro `"Informe o título."`; título com 121 caracteres → erro de tamanho
- `destination:"não é url"` → `"Informe uma URL válida."`
- `slug:"ab"` → erro `"O slug precisa ter pelo menos 3 caracteres."`
- dois `"promo"` não ignorados → o de linha maior tem erro `"Slug repetido no arquivo (linha 2)."`; se o primeiro estiver `ignored`, o segundo fica `"new"`
- slug em `existingBySlug` e `updateConfirmed:false` → `"conflict"`, `existing` preenchido; com `updateConfirmed:true` → `"update"`
- `ignored:true` → `"ignored"` mesmo com erros
- `expira:"01/12/2026 10:00"` em linha nova → erro `"A expiração precisa ser depois do momento atual."`; em `"update"` com `existing.expiresAt` = essa data → sem erro; com outra data passada → erro
- `expira:"xx"` → `"Data inválida. Use dd/mm/aaaa hh:mm."`
- 21 tags → `"Use no máximo 20 tags por link."`
- tag `"promocao"` com lookup contendo `"Promoção"` → `resolvedTags:[{name:"Promoção",isNew:false}]`; tag nova com `tagDecisions[key]=false` → removida de `resolvedTags`; sem decisão → `isNew:true` mantida
- `collectNewTags` com duas linhas usando `"Natal"` e `"natal"` → `[{key, name:"Natal", rowCount:2}]`

- [ ] **Step 3: Rodar e ver falhar** — `npx vitest run lib/links/import` · FAIL.

- [ ] **Step 4: Implementar** — validar título/destino com `createLinkSchema.shape`-equivalentes (zod `z.string().trim().min(1,"Informe o título.").max(120,"O título pode ter no máximo 120 caracteres.")` e destino via `normalizeDestinationUrl` + `z.string().url("Informe uma URL válida.")`), slug com `customSlugSchema` (1ª mensagem). Comparação de data "igual" por minuto (`Math.floor(ms/60000)`). Repetidos contados só entre linhas não ignoradas, por ordem de `line`.

- [ ] **Step 5: Rodar e ver passar** — PASS. Rodar também `npm run lint`.

- [ ] **Step 6: Commit** — `git commit -m "feat: normalização e validação das linhas da importação"`

---

### Task 4: Modelos para download

**Files:**

- Create: `lib/links/import/template-file.ts`
- Create: `app/api/links/import/template/route.ts`
- Test: `lib/links/import/__tests__/template-file.test.ts`

**Interfaces:**

- Produces: `IMPORT_TEMPLATE_EXAMPLE: Record<ImportColumnId, string>` = `{ titulo:"Link de exemplo", slug:"link-exemplo", destino:"https://exemplo.com", tags:"Marketing", expira:"31/12/2026 18:00" }`; `buildImportTemplateCsv(): string`; `buildImportTemplateXlsx(): Promise<Buffer>`; rota `GET /api/links/import/template?formato=csv|xlsx`.

- [ ] **Step 1: Teste que falha** — `buildImportTemplateCsv()` === `"﻿titulo;slug;destino;tags;expira\r\nLink de exemplo;link-exemplo;https://exemplo.com;Marketing;31/12/2026 18:00\r\n"`; e `tableToRecords(parseCsv(buildImportTemplateCsv()))` → 1 registro válido.
- [ ] **Step 2: Rodar e ver falhar** — FAIL.
- [ ] **Step 3: Implementar** — XLSX com `write-excel-file/node` (cabeçalho em negrito, todas as células texto, colunas largas). Rota: formato inválido → 400 JSON `{error:{message:"Formato inválido: use csv ou xlsx."}}`; sucesso com `Content-Disposition: attachment; filename="modelo-importacao-links.<ext>"`, `Cache-Control: no-store`, mesmos content-types de `app/api/links/export/route.ts`.
- [ ] **Step 4: Rodar e ver passar** — PASS; `curl -s -o /dev/null -w "%{http_code}" "localhost:3000/api/links/import/template?formato=xlsx"` → `200`; `formato=pdf` → `400`.
- [ ] **Step 5: Commit** — `git commit -m "feat: modelos CSV e Excel para importação de links"`

---

### Task 5: Server actions de consulta e gravação

**Files:**

- Create: `app/actions/import-links-lookup.ts`
- Create: `app/actions/import-links.ts`
- Create: `lib/links/import/import-payload.ts` (schemas zod do payload + `buildImportPayload`)
- Test: `lib/links/import/__tests__/import-payload.test.ts`

**Interfaces:**

- Consumes: tipos e `evaluateImportRows`, `tagMatchKey` (Task 3).
- Produces:

  ```ts
  // import-payload.ts
  export type ImportExpiryInput =
    { kind: "keep" } | { kind: "none" } | { kind: "date"; iso: string };
  export type ImportRowInput = {
    line: number;
    mode: "create" | "update";
    linkId?: string;
    title: string;
    slug: string;
    destination: string;
    tags: string[] | null; // null = manter (update com célula vazia)
    expiry: ImportExpiryInput; // create: "empty" vira {kind:"none"}; update: "empty" vira {kind:"keep"}
  };
  export type ImportLinksInput = {
    createTags: string[];
    rows: ImportRowInput[];
  };
  export const importLinksInputSchema: z.ZodType<ImportLinksInput>; // rows 1..1000, createTags ≤ 200
  export function buildImportPayload(
    rows: EvaluatedImportRow[],
  ): ImportLinksInput; // só status "new" e "update"; createTags = nomes de resolvedTags isNew, sem repetir por tagMatchKey
  // import-links-lookup.ts ("use server")
  export async function lookupImportData(
    slugs: string[],
  ): Promise<
    { ok: true; lookup: ImportLookup } | { ok: false; message: string }
  >;
  // import-links.ts ("use server")
  export type ImportLinksResult =
    | {
        status: "success";
        created: number;
        updated: number;
        failed: { line: number; message: string }[];
      }
    | { status: "error"; message: string };
  export async function importLinks(input: unknown): Promise<ImportLinksResult>;
  ```

- [ ] **Step 1: Testes que falham** (`import-payload.test.ts`)
- linha `"update"` com `expira:""` e `tags:[]` → `expiry:{kind:"keep"}`, `tags:null`, `linkId` = `existing.id`
- linha `"new"` com `expira:""` → `expiry:{kind:"none"}`, `tags:[]`; com `"Sem expiração"` → `{kind:"none"}` também em update
- linhas `"conflict"`, `"error"`, `"ignored"` → fora de `rows`
- duas linhas com tag nova `"Natal"`/`"natal"` → `createTags:["Natal"]`
- `importLinksInputSchema.safeParse({createTags:[],rows:[]}).success` → `false`; `rows` com `mode:"update"` sem `linkId` → `false`

- [ ] **Step 2: Rodar e ver falhar** — FAIL.

- [ ] **Step 3: Implementar `buildImportPayload` e schemas** — `destination` enviada já normalizada (`normalizeDestinationUrl`).

- [ ] **Step 4: Implementar `lookupImportData`** — `slugs` deduplicados, máx. 1000; `select id, slug, title, destination_url, expires_at` com `.in("slug", lote)` em lotes de 200; todas as tags `select id, name`.

- [ ] **Step 5: Implementar `importLinks`** — validar com `importLinksInputSchema` (erro → `{status:"error", message:"Dados da importação inválidos."}`); revalidar cada linha no servidor com as mesmas regras da Task 3 (data passada permitida em update só se igual à atual, conferida lendo o link); criar tags: casar `createTags` com as existentes por `tagMatchKey` e inserir só as que faltam; mapa `tagMatchKey → id`. Por linha: create → `insert` em `links` + `link_tags`; `23505` → falha `"Slug indisponível."`; update → `update` de `title`, `destination_url` e `expires_at` (exceto `keep`) por `linkId`; se `tags !== null`, apagar e reinserir `link_tags` (padrão de `app/actions/update-link.ts`). Erros por linha vão para `failed`, não interrompem as demais. Mesma estratégia de atualização da tela que `app/actions/create-link.ts` usa.

- [ ] **Step 6: Rodar e ver passar** — `npx vitest run` PASS; `npx tsc --noEmit` sem erros.

- [ ] **Step 7: Commit** — `git commit -m "feat: server actions para consultar e gravar a importação"`

---

### Task 6: Botão Importar e rascunho

**Files:**

- Create: `lib/links/import/draft-storage.ts`
- Create: `components/links/import-links-button.tsx`
- Modify: `components/links/links-list.tsx` (toolbar: `ImportLinksButton` antes de `ExportLinksButton`)

**Interfaces:**

- Consumes: `readImportFile`, `recordsToImportRows`, `ImportDraft`.
- Produces: `IMPORT_DRAFT_KEY = "qr-links-import-draft"`, `saveImportDraft(draft: ImportDraft): void`, `loadImportDraft(): ImportDraft | null` (JSON inválido → null), `clearImportDraft(): void`, `subscribeImportDraft(cb: () => void): () => void` (para `useSyncExternalStore`); `<ImportLinksButton />` sem props.

- [ ] **Step 1: Implementar o rascunho** — `sessionStorage`; `save`/`clear` disparam um evento próprio para os inscritos.
- [ ] **Step 2: Implementar o botão** — Button outline com ícone `UploadIcon` (lucide) e texto "Importar"; `DropdownMenu` com: "Escolher arquivo (CSV ou Excel)…" (abre `<input type="file" accept=".csv,.xlsx">` oculto), "Baixar modelo CSV", "Baixar modelo Excel" (links para a rota da Task 4). Ao escolher: `readImportFile` → erro vira `toast.error(message)`; sucesso → `saveImportDraft({fileName, rows, tagDecisions:{}})` e `router.push("/links/importar")`. Enquanto lê, botão desabilitado com "Lendo…".
- [ ] **Step 3: Verificar** — `npm run lint` e `npx tsc --noEmit` limpos; em `http://localhost:3000/links` o botão aparece à esquerda de "Exportar" e os dois modelos baixam.
- [ ] **Step 4: Commit** — `git commit -m "feat: botão Importar na tela de links"`

---

### Task 7: Página de prévia `/links/importar`

**Files:**

- Create: `app/(app)/links/importar/page.tsx` (título da página "Importar links")
- Create: `components/links/import/import-links-page.tsx` (lê o rascunho via `useSyncExternalStore`; sem rascunho mostra a escolha de arquivo e os modelos reaproveitando a lógica do botão; com rascunho renderiza `<ImportEditor key={draft.fileName} initialDraft={draft} />`)
- Create: `components/links/import/import-editor.tsx` (estado do rascunho em `useState(initialDraft)`; toda alteração chama `saveImportDraft` no próprio handler)
- Create: `components/links/import/import-summary.tsx`, `import-new-tags-panel.tsx`, `import-rows-table.tsx`, `import-result.tsx`

**Interfaces:**

- Consumes: Tasks 3, 5, 6.
- Produces: rota `/links/importar`.

- [ ] **Step 1: Ler** `node_modules/next/dist/docs/` sobre páginas client e `cacheComponents` antes de criar a rota.
- [ ] **Step 2: Editor e consulta** — ao montar, `lookupImportData(slugs de todas as linhas)`; ao sair (blur) de um campo de slug: normalizar com `normalizeImportSlug` e consultar só aquele slug, mesclando no lookup. Enquanto o lookup não chega, linhas sem erro mostram "Verificando…" e o botão Importar fica desabilitado. Avaliação com `evaluateImportRows(rows, lookup, tagDecisions, new Date())` via `useMemo`.
- [ ] **Step 3: Cabeçalho e resumo** — nome do arquivo, "N linhas"; botões "Cancelar" (`clearImportDraft` + `router.push("/links")`) e "Importar N links" (N = novos + atualizar). Chips Novos · Atualizar · Slug já existe · Com erro · Ignorados com contagem, clicáveis para filtrar (clicar no ativo limpa o filtro).
- [ ] **Step 4: Painel de tags novas** — só se `collectNewTags` não vazio: "Tags que ainda não existem"; cada uma com checkbox "Cadastrar" (marcado por padrão) e "usada em N linhas".
- [ ] **Step 5: Tabela** — colunas Situação, Linha, Título, Slug, Destino, Tags, Expira, Ação. Inputs nas células de título, slug, destino, tags (texto separado por vírgula, mostrado como chips com tag nova destacada "nova") e expira (placeholder `dd/mm/aaaa hh:mm`). Abaixo do slug, quando mudou: "Arquivo: <originalSlug>". Erros em texto vermelho abaixo da linha. Conflito: menu "Atualizar o link existente" / "Trocar o slug" (foca o campo de slug) / "Ignorar"; com Atualizar, mostrar "Hoje: <destino atual>". Toda linha tem "Ignorar"/"Incluir de novo". Badges de situação: Novo, Atualizar, Slug já existe, Erro, Ignorado.
- [ ] **Step 6: Confirmar e resultado** — se houver linhas `conflict` ou `error`, Dialog: "X linhas com slug já existente sem escolha e Y com erro não serão importadas. Continuar?". Chamar `importLinks(buildImportPayload(avaliadas))` com spinner "Importando…". Sucesso: `clearImportDraft`, mostrar `ImportResult` ("N criados · N atualizados · N ignorados · N com erro", lista "Linha X: motivo"), botões "Ver links" (`/links`) e "Importar outro arquivo". Erro geral → `toast.error`.
- [ ] **Step 7: Verificar no navegador (Playwright)** — com um CSV de teste em `/private/tmp/...scratchpad`: (a) linha com slug existente → "Slug já existe", Atualizar → "Atualizar"; (b) tag `"promocao"` não aparece como nova; tag `"Natal"` aparece no painel; (c) slug `"Link 1"` vira `link-1`; (d) recarregar a página mantém as edições; (e) importar e conferir no `/links` os criados/atualizados; (f) tema escuro e largura 390 px sem quebrar. Apagar no fim os links e tags de teste criados (perguntar à usuária antes de apagar, pois o banco é o de produção).
- [ ] **Step 8: Lint/tipos/build** — `npm run lint`, `npx tsc --noEmit`, `npx vitest run`, `npm run build` sem erros.
- [ ] **Step 9: Commit** — `git commit -m "feat: página de prévia e confirmação da importação de links"`
