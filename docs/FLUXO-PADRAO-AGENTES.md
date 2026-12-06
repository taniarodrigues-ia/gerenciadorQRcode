# Fluxo padrão para agentes de IA

Documento **portável**: vale para Cursor, Claude Code, Codex, Copilot e qualquer assistente que leia este repositório. Copie ou referencie este arquivo em instruções globais de outras ferramentas.

## Princípio

**Nada vai para produção sem passar por branch, validação humana e Pull Request**, salvo hotfix pedido explicitamente na conversa.

## Ordem obrigatória

| #   | Etapa                                                                      | Quem                                      |
| --- | -------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | Criar **branch** a partir da `main` (`feat/…`, `fix/…`, `chore/…`)         | Agente                                    |
| 2   | **Implementar** (commits em português: `feat:`, `fix:`, `chore:`, `docs:`) | Agente                                    |
| 3   | Testar localmente (`npm run dev` → http://localhost:3000)                  | Usuária                                   |
| 4   | **Aguardar ok explícito** da usuária para publicar                         | Agente para                               |
| 5   | Push, abrir **PR** para `main`, checks verdes + preview Vercel             | Agente                                    |
| 6   | **Merge** na `main` → deploy produção (Vercel)                             | Agente (após ok + CI)                     |
| 7   | **Migration** Supabase remota se o PR trouxe SQL novo                      | Agente avisa / executa conforme combinado |

## Regras de ouro

- **Uma mudança lógica = uma branch + um PR.**
- **Nunca** push de feature direto na `main`.
- **Nunca** editar migration já aplicada; só arquivo novo em `supabase/migrations/`.
- Código que usa coluna/tabela nova **no mesmo PR** que a migration.
- Textos de UI, commits e docs em **português**.

## QR Links — referências deste repo

| Recurso                                            | Conteúdo                                   |
| -------------------------------------------------- | ------------------------------------------ |
| [WORKFLOW.md](./WORKFLOW.md)                       | Ambientes, URLs, passo a passo detalhado   |
| [AGENTS.md](../AGENTS.md)                          | Stack, setup, convenções                   |
| `.cursor/rules/validacao-local-antes-producao.mdc` | Validação local **antes** de push/PR/merge |
| `.cursor/rules/qr-links-workflow.mdc`              | GitHub, Vercel, Supabase deste projeto     |

Produção: merge na `main` → https://gerenciador-qr-code.vercel.app

## Dados no Supabase (contexto atual)

Todo o conteúdo de `links` em uso hoje é **fictício / de teste** (inclui seed de benchmark). Manter enquanto houver testes de busca e paginação. Limpeza futura: ver [BUSCA-PERFORMANCE.md](./BUSCA-PERFORMANCE.md) e `supabase/scripts/`.

## Comunicação do agente

**Antes de publicar** — bloco **“Validar no local”**:

- URL e rota
- Checklist curto do que verificar
- Pergunta: _“Está ok para eu publicar (PR + merge)?”_

**Depois do ok / merge** — bloco **“Próximo passo no Git”**:

- Branch, PR (link), merge feito ou bloqueado, URL de produção, migrations pendentes ou aplicadas

## Outras ferramentas

1. Abra o projeto com este repositório clonado.
2. Aponte a ferramenta para **`AGENTS.md`** e **`docs/FLUXO-PADRAO-AGENTES.md`** (instruções do projeto ou “read AGENTS.md first”).
3. No Cursor, use também `.cursor/rules/` e a regra global `~/.cursor/rules/git-workflow-pr-producao.mdc`.

## Exceções (só com pedido explícito na conversa)

- Hotfix urgente em produção
- Somente docs/regras de workflow (sem mudança de comportamento do app)
- “Pode publicar sem eu validar” / “pode fazer merge direto”
