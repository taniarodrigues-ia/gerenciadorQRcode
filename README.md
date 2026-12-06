# QR Links

Gerenciador de links curtos para QR Code, feito com **Next.js 16**, **TypeScript**, **Tailwind CSS** e **Supabase**. Sem login por enquanto.

## O que já existe

- Tabela `links` (migration em `supabase/migrations/`)
- Tela **Novo link** em `/` e `/links/new`
- Redirecionamento público em `/r/[slug]` (para testar o link curto)

## Configuração

1. Copie o exemplo de variáveis:

```bash
cp .env.example .env.local
```

2. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` do seu projeto Supabase.

3. Aplique a migration no Supabase (SQL Editor ou CLI):

```bash
# com Supabase CLI, se estiver linkado ao projeto
supabase db push
```

Ou cole o conteúdo de `supabase/migrations/20251205194000_create_links.sql` no SQL Editor.

4. Suba o app:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) (ou `/links/new`).

## Para agentes de IA

Se você for um assistente automatizado (Cursor, Codex, Claude Code, etc.), siga o fluxo do repositório antes de alterar código ou produção:

- **Workflow completo:** [docs/WORKFLOW.md](docs/WORKFLOW.md) — branch, PR, validação (preview ou local), merge na `main` quando os checks passarem (não deixar parado “aguardando merge” salvo pedido explícito).
- **Contexto do app e stack:** [AGENTS.md](AGENTS.md).
- **Este projeto no Cursor:** regra em `.cursor/rules/qr-links-workflow.mdc` (GitHub, Vercel, Supabase).
- **Produção:** merge na `main` → deploy em https://gerenciador-qr-code.vercel.app (projeto Vercel `gerenciador-qr-code`).
- **Banco:** migrations novas só em `supabase/migrations/`; não editar migrations antigas.

## Próximos passos (sugeridos)

- Exibir QR Code na confirmação após criar o link
- Listagem e edição de links
