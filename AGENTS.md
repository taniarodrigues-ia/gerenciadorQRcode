<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# QR Links — gerenciador de links curtos para QR Code

## Objetivo

O usuário cadastra uma URL de destino e recebe um link curto (`/r/<slug>`), que é o conteúdo colocado no QR Code. Como o QR aponta para o link curto, o destino pode mudar depois sem reimprimir o QR.

## Stack

- Next.js (App Router), React, TypeScript, Tailwind CSS
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`), cliente de servidor em `lib/supabase/server.ts`
- Zod para validação (`lib/validations/link.ts`)
- nanoid para geração de slug (`lib/slug.ts`)

O esquema do banco fica em `supabase/migrations/`; as regras de validação de slug, URL e título ficam em `lib/validations/link.ts` e devem continuar alinhadas com as restrições do banco.

## Configuração local

1. `cp .env.example .env.local` e preencher `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. Aplicar as migrations (`supabase db push` ou colar no SQL Editor)
3. `npm run dev` e abrir http://localhost:3000

Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.

## Convenções

- Textos da interface, mensagens de commit e documentação em português

## Git, PR e produção

Espelho portável (mesmo texto): [docs/FLUXO-PADRAO-AGENTES.md](docs/FLUXO-PADRAO-AGENTES.md). Detalhes de ambientes: [docs/WORKFLOW.md](docs/WORKFLOW.md).

### Princípio

**Nada vai para produção sem passar por branch, validação humana e Pull Request**, salvo hotfix pedido explicitamente na conversa.

A regra **`.cursor/rules/validacao-local-antes-producao.mdc`** prevalece: **não** fazer push, PR ou merge antes do ok da usuária no local.

### Ordem obrigatória

| # | Etapa | Quem |
|---|--------|------|
| 1 | Criar **branch** a partir da `main` (`feat/…`, `fix/…`, `chore/…`) | Agente |
| 2 | **Implementar** (commits em português: `feat:`, `fix:`, `chore:`, `docs:`) | Agente |
| 3 | Testar localmente (`npm run dev` → http://localhost:3000) | Usuária |
| 4 | **Aguardar ok explícito** da usuária para publicar | Agente para |
| 5 | Push, abrir **PR** para `main`, checks verdes + preview Vercel | Agente |
| 6 | **Merge** na `main` → deploy produção | Agente (após ok + CI) |
| 7 | **Migration** Supabase remota se o PR trouxe SQL novo | Agente avisa / executa conforme combinado |

### Ambientes deste projeto

- **GitHub:** `taniarodrigues-ia/gerenciadorQRcode`, produção na branch `main`.
- **Vercel:** `gerenciador-qr-code` — merge na `main` → https://gerenciador-qr-code.vercel.app
- **Supabase:** projeto **Projeto QR Code** (`uawbbyrebecvrosbipss`), migrations em `supabase/migrations/`.
- Código que usa coluna/tabela nova **no mesmo PR** que a migration.

### Regras de ouro

- **Uma mudança lógica = uma branch + um PR.**
- **Nunca** push de feature direto na `main`.
- **Nunca** editar migration já aplicada; só arquivo novo em `supabase/migrations/`.

### Dados no Supabase (contexto atual)

Todo o conteúdo de `links` é **fictício / de teste**. Manter enquanto houver testes. Limpeza: [docs/BUSCA-PERFORMANCE.md](docs/BUSCA-PERFORMANCE.md) e `supabase/scripts/`.

### Comunicação do agente

**Antes de publicar** — bloco **“Validar no local”**: URL/rota, checklist curto, pergunta *“Está ok para eu publicar (PR + merge)?”*

**Depois do ok / merge** — bloco **“Próximo passo no Git”**: branch, link do PR, merge, URL de produção, migrations.

### Outras ferramentas

Leia este **`AGENTS.md`** (e `CLAUDE.md`, que o importa). No Cursor, use também `.cursor/rules/` e `~/.cursor/rules/git-workflow-pr-producao.mdc`. GitHub Copilot: `.github/copilot-instructions.md`.

### Exceções (só com pedido explícito na conversa)

- Hotfix urgente em produção
- Somente docs/regras de workflow sem mudança de comportamento do app
- “Pode publicar sem eu validar” / “pode fazer merge direto”
