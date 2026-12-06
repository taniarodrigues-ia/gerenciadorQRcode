# QR Links

Gerenciador de links curtos para QR Code, feito com **Next.js 16**, **TypeScript**, **Tailwind CSS** e **Supabase**. Sem login por enquanto.

## O que já existe

- Tabela `links` (migration em `supabase/migrations/`)
- Tela **Novo link** em `/links/novo`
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

Abra [http://localhost:3000/links/novo](http://localhost:3000/links/novo).

## Próximos passos (sugeridos)

- Exibir QR Code na confirmação após criar o link
- Listagem e edição de links
