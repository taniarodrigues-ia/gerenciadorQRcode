# Fluxo de trabalho — QR Links

Este projeto está **em produção** e segue desenvolvimento por **Pull Request**.

## Ambientes

| Ambiente | O quê                                                       |
| -------- | ----------------------------------------------------------- |
| Produção | https://gerenciador-qr-code.vercel.app — branch `main`      |
| Preview  | URL gerada pela Vercel em cada PR                           |
| Local    | `npm run dev` → http://localhost:3000                       |
| Banco    | Supabase — migrations versionadas em `supabase/migrations/` |

## Passo a passo

1. Criar branch a partir da `main` (`feat/nome-da-mudanca`).
2. Implementar e commitar (mensagens em português).
3. Push e abrir **PR** para `main`.
4. Validar: checks do PR verdes + testes no **Preview** (ou local, se o preview exigir login) — formulário, `/r/slug`, tags, expiração, etc.
5. **Merge na `main`** assim que a validação passar (o agente pode executar o merge; não ficar “aguardando” a usuária sem necessidade) → produção atualiza.
6. Se houver migration nova e ainda não aplicada no Supabase: `supabase db push` (ou SQL no dashboard).

## O que evitar

- Push direto na `main` com feature em andamento.
- Vários assuntos num único PR grande.
- Migration em produção sem o código que depende dela (ou o contrário).

As regras para agentes de IA estão em `.cursor/rules/` e na regra global do Cursor em `~/.cursor/rules/git-workflow-pr-producao.mdc`.
