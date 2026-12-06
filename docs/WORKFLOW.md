# Fluxo de trabalho — QR Links

Este projeto está **em produção** e segue desenvolvimento por **Pull Request**.

**Fluxo canônico para qualquer agente/ferramenta:** [FLUXO-PADRAO-AGENTES.md](./FLUXO-PADRAO-AGENTES.md)

## Ambientes

| Ambiente | O quê                                                       |
| -------- | ----------------------------------------------------------- |
| Produção | https://gerenciador-qr-code.vercel.app — branch `main`      |
| Preview  | URL gerada pela Vercel em cada PR                           |
| Local    | `npm run dev` → http://localhost:3000                       |
| Banco    | Supabase — migrations versionadas em `supabase/migrations/` |

## Passo a passo

1. Criar branch a partir da `main` (`feat/nome-da-mudanca`).
2. Implementar (mensagens de commit em português).
3. **Validar no local** com `npm run dev` → http://localhost:3000. A usuária confirma se está ok **antes** de publicar.
4. Só após o ok: commit (se ainda não commitado), push e abrir **PR** para `main`.
5. Checks do PR verdes + preview Vercel (opcional); **merge na `main`** após aprovação da usuária e CI ok → produção atualiza.
6. Se houver migration nova e ainda não aplicada no Supabase: `supabase db push` (ou SQL no dashboard), em geral alinhado ao merge.

Regra permanente para agentes: `.cursor/rules/validacao-local-antes-producao.mdc`.

## O que evitar

- Push direto na `main` com feature em andamento.
- Vários assuntos num único PR grande.
- Migration em produção sem o código que depende dela (ou o contrário).

As regras para agentes de IA estão em:

- `docs/FLUXO-PADRAO-AGENTES.md` (portável entre ferramentas)
- `.cursor/rules/` (Cursor neste projeto)
- `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`
- Regra global do Cursor: `~/.cursor/rules/git-workflow-pr-producao.mdc`

## Dados de teste no Supabase

Atualmente **todos os links cadastrados são fictícios** (testes de busca, paginação e features). Manter até a usuária pedir limpeza. Scripts e remoção: `supabase/scripts/` e [BUSCA-PERFORMANCE.md](./BUSCA-PERFORMANCE.md).
