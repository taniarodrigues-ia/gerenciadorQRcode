# Busca na listagem — medição (5 021 links)

Contexto: seed `supabase/scripts/seed_benchmark_links.sql` (5 000 slugs `b000001`–`b005000`) + links reais.

## Funcionalidade (critérios do app)

| Cenário         | Termo `q`           | Total esperado                  | Resultado |
| --------------- | ------------------- | ------------------------------- | --------- |
| Lista completa  | _(vazio)_           | 5 021                           | OK        |
| Título          | `google`            | 66 (50 benchmark + links reais) | OK        |
| Slug            | `b000123`           | 1                               | OK        |
| Sem expiração   | `sem expiração`     | 1 019                           | OK        |
| Data (Brasília) | `15/08/2025`        | 14 no dia                       | OK        |
| Sem match       | `xyzxyzxyznotfound` | 0                               | OK        |

Paginação: 25 itens/página → ~201 páginas com busca vazia.

## Postgres (Supabase remoto)

Tempos de **execução no banco** (EXPLAIN ANALYZE), não incluem rede:

- Lista ordenada por `created_at` (5 021 linhas): **~3 ms** (seq scan + sort top-N).
- `ILIKE '%google%'` em título/slug/destino: **~17 ms** (seq scan).
- `expires_at IS NULL`: **~0,8 ms** (seq scan).

Com ~5k linhas o gargalo **não** é o índice SQL; `pg_trgm`/full-text só passa a valer na casa de dezenas/centenas de milhares de links.

## Aplicação (latência via API)

Cada listagem faz até **3** idas à rede: tags (se há `q`), contagem e dados (com join em `link_tags`).

**Antes:** contagem e dados em sequência → mediana ~0,8–1,0 s por busca.

**Depois:** `Promise.all` entre contagem e dados em `listLinksPage` → mediana ~0,28–0,59 s (script `node --env-file=.env.local scripts/benchmark-search.mjs`, rede até `us-east-1`).

## Índices (migration `20251206153000_links_search_indexes.sql`)

- `pg_trgm` + GIN em `title`, `slug`, `destination_url` e `tags.name` (busca `ILIKE '%…%'`).
- `(created_at DESC, id DESC)` para ordenação estável e keyset.
- Parcial `expires_at IS NULL` para “sem expiração”.

Aplicar no remoto após merge: `supabase db push` ou SQL Editor.

## Paginação em grande volume

- Páginas **1–40**: offset (`?page=`).
- **> 40 páginas** no total: numeração limitada; **Próxima/Anterior** usam cursor (`?after=` / `?before=` encodable) para evitar `OFFSET` enorme.
- Ordenação com desempate em `id` para cursores estáveis.

## Reexecutar medição

```bash
node --env-file=.env.local scripts/benchmark-search.mjs
```

## Limpar dados de benchmark

```sql
delete from public.links where slug ~ '^b[0-9]{6}$';
```
