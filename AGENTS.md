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

**Leia primeiro:** [docs/FLUXO-PADRAO-AGENTES.md](docs/FLUXO-PADRAO-AGENTES.md) (fluxo padrão para qualquer ferramenta).

- Produção: merge na `main` → deploy Vercel (`gerenciador-qr-code`).
- Desenvolvimento: **branch + implementação + validação local pela usuária** (`npm run dev`); só depois do ok dela → PR → merge quando os checks passarem. Ver `.cursor/rules/validacao-local-antes-producao.mdc`.
- Uma mudança lógica por PR; migrations novas em `supabase/migrations/`.
- Detalhes: `docs/WORKFLOW.md` e `.cursor/rules/qr-links-workflow.mdc`.
- Dados Supabase hoje: **todos os links são fictícios** (ambiente de teste até limpeza futura).
