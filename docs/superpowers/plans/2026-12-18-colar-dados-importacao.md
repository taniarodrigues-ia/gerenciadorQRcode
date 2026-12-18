# Colar dados na importação — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Opção "Colar dados" que lê texto copiado de planilha e abre a prévia de importação existente.
**Architecture:** `parseCsv` passa a detectar tabulação; `tableToRecords` ganha modo sem cabeçalho; `readPastedText` junta os dois; o hook do seletor ganha `importPastedText`; diálogo novo usado no menu e na página vazia.
**Tech Stack:** Next.js 16.5, React 19.3, Vitest 4.
**Spec:** `docs/superpowers/specs/2026-12-18-colar-dados-importacao-design.md`

## Global Constraints

- Textos em pt-BR. Ordem do modelo: `titulo, slug, destino, tags, expira`. Limite 1.000 linhas.
- Aviso exato: "Sem cabeçalho: usamos a ordem do modelo". Nome do rascunho: "Dados colados".

## Review Focus

1. Colar com linha final vazia ou `\r\n` do Windows → sem linha fantasma (Task 1).
2. Colar só uma coluna (sem tabs) com cabeçalho → erro claro de colunas obrigatórias (Task 1).
3. Célula com vírgula num texto separado por tab ("Vendas, Promoção") → uma célula (Task 1).

### Task 1: Leitura de texto colado

**Files:** Modify `lib/links/import/parse-csv.ts`, `lib/links/import/columns.ts`, `lib/links/import/types.ts`; Create `lib/links/import/read-pasted-text.ts`; Test `lib/links/import/__tests__/parse-csv.test.ts`, `columns.test.ts`, `read-pasted-text.test.ts`.
**Interfaces:** `ImportTableResult` ok ganha `headerless: boolean`; `tableToRecords(table: string[][], options?: { allowHeaderless?: boolean }): ImportTableResult`; `readPastedText(text: string): ImportTableResult`.

- [ ] Testes: `parseCsv("a\tb\n1\t2")` → `[["a","b"],["1","2"]]`; `parseCsv("t\ttags\nX\tVendas, Promoção")` → célula `"Vendas, Promoção"`; `tableToRecords([["Link 1","link 1","https://x.com"]], {allowHeaderless:true})` → ok, `headerless:true`, registro `{line:1,titulo:"Link 1",slug:"link 1",destino:"https://x.com",tags:"",expira:""}`; sem a opção → erro de colunas; com cabeçalho → `headerless:false`; `readPastedText` com o exemplo da usuária (tab, cabeçalho `titulo slug destino tags expira`, 3 linhas, `\r\n` e linha final vazia) → 3 registros, linhas 2–4; `readPastedText("   ")` → `{ok:false, message:"Cole as linhas da planilha antes de continuar."}`.
- [ ] Ver falhar → implementar → ver passar → commit `feat: leitura de dados colados da planilha`.

### Task 2: Diálogo "Colar dados"

**Files:** Modify `components/links/import/use-import-file-picker.tsx` (expor `importPastedText(text: string): string | null` — devolve mensagem de erro ou navega), `components/links/import-links-button.tsx`, `components/links/import/import-links-page.tsx`; Create `components/links/import/paste-data-dialog.tsx` (`PasteDataDialog({ open, onOpenChange, onSubmit: (text) => string | null })`).

- [ ] Item de menu "Colar dados" (ícone ClipboardPaste) abaixo de "Escolher arquivo"; botão "Colar dados" na página vazia; diálogo com Textarea (8 linhas, mono), dica, erro em vermelho, Continuar desabilitado com texto vazio. Sem cabeçalho → `toast.info("Sem cabeçalho: usamos a ordem do modelo")`.
- [ ] Verificar no navegador: colar o exemplo da usuária → prévia com 3 linhas, slugs `link-1..3`, tag "Importação" sugerida; colar sem cabeçalho → aviso e mesma prévia; cancelar a prévia. Lint, tsc, vitest, build. Commit `feat: colar dados da planilha na importação de links`.
