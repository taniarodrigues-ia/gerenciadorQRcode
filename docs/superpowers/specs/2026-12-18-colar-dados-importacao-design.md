# Colar dados na importação de links — design curto

Data: 18/12/2026 · Branch: `feat/colar-dados-importacao`

**Intenção:** importar copiando linhas direto da planilha (Excel, Google Planilhas, Numbers), sem salvar arquivo.

**Como funciona:** o menu Importar (e a página `/links/importar` sem rascunho) ganha **Colar dados**. Abre uma janela com caixa de texto ("Copie as linhas da planilha, incluindo o cabeçalho, e cole aqui"), Cancelar e Continuar. Continuar lê o texto e abre a mesma prévia de `/links/importar` (nome mostrado: "Dados colados").

**Leitura:** separador detectado entre tabulação (padrão ao copiar de planilha), `;` e `,`; cabeçalho reconhecido como no arquivo. **Sem cabeçalho reconhecível** (decisão da usuária): usa a ordem do modelo `titulo, slug, destino, tags, expira`, conta as linhas a partir de 1 e avisa "Sem cabeçalho: usamos a ordem do modelo". Sem cabeçalho e com menos de 3 colunas (titulo, slug, destino): pede para copiar o cabeçalho. Vazio ou mais de 1.000 linhas: mensagem na janela, que continua aberta.

**Data sem hora** (decisão minha, o exemplo da usuária usa `14/01/2027`): aceita `dd/mm/aaaa` valendo até 23:59 do dia, também na importação por arquivo.

**Abordagens:** (1) reaproveitar o leitor de CSV com detecção de tabulação — escolhida, todo o resto da importação é reaproveitado; (2) ler a área de transferência por API do navegador (`navigator.clipboard`) — pede permissão e não funciona em todos os navegadores, sem ganho.

**Fora do escopo:** colar imagens ou HTML formatado; arquivo sem cabeçalho (continua exigindo cabeçalho).
