# CLAUDE.md — PoE Price Overlay

> Instruções deste projeto. Em conflito com qualquer convenção externa, a **consistência
> interna daqui vence**. Sempre responder em **PT-BR**. A referência de padrão é o
> repositório `paiineli/lawllit`: na dúvida, fazer como ele faz.
>
> Projeto pessoal do Lucas. Não é código corporativo e não segue processo de chamado,
> branch ou Pull Request de empresa nenhuma.

## O que é

Overlay de consulta de preço para Path of Exile 1 e 2. Com o jogo em foco, o atalho (padrão `Ctrl+D`) manda
um `Ctrl+C` ao jogo, lê o texto do item na área de transferência e abre uma janela ao lado
do cursor. O jogo é detectado pelo título da janela (`Path of Exile` ou `Path of Exile 2`).

O PoE 1 é testado primeiro porque o PoE 2 só fica gratuito em 11/12/2026. Tudo que muda
entre os dois jogos recebe o `Jogo` como parâmetro.

## Estrutura

```
src/main/            processo principal: atalhos, cópia do item, janela do jogo, overlay, bandeja
src/preload/         ponte entre main e tela, expõe só window.overlay
src/renderer/        tela em Vue 3
src/compartilhado/   o que main e tela usam: jogo, canais de IPC, leitor de item
test/itens/          um .txt por item copiado do jogo, separado por poe1/ e poe2/
resources/           ícones
```

`main`, `preload` e `renderer` ficam com esse nome porque é a convenção do electron-vite.

Fluxo: `atalho → jogoEmFoco → copiarItemSobCursor → lerItem → enviarParaOverlay → App.vue`.

Preço: `PainelPrecos.vue → prepararConsulta (filtros sugeridos) → buscarPrecos → search + fetch do trade`.
O que monta a busca (`compartilhado/trade`) é puro e testado. O que fala com a rede fica em `main/trade`.

## Fases

1. Esqueleto, atalho global e captura do item. **Feito.**
2. Leitor do texto do item para os dois jogos. **Feito.**
3. Busca no trade (`/api/trade` no PoE 1, `/api/trade2` no PoE 2) e lista de preços. **Feito.**
4. Preço de moeda, runa e carta pelo poe.ninja. **Feito.**
5. Configurações, instalador e atualização automática pelo GitHub Releases. **Feito.**

## Regras do jogo que não podem ser quebradas

- **Uma tecla, uma ação.** O atalho manda exatamente um `Ctrl+C`. Nada de macro, nada de
  sequência de teclas.
- **Nunca ler memória do jogo nem a tela.** A única entrada é o texto que o jogo copia.
- **Respeitar o rate limit do trade** lendo os cabeçalhos `X-Rate-Limit-*`. Estourar dá
  bloqueio temporário de IP para quem usa o app.

## Estilo de código

**Tudo em português**: arquivo, função, variável, tipo, classe CSS, token CSS e texto de tela.

- **Termo do jogo fica como o jogo escreve.** `Rare`, `Item Level`, `Shaper`, `Sockets` são o
  texto que chega no `Ctrl+C`, não são traduzidos. Os campos do nosso tipo são em português
  (`raridade`, `nivelItem`, `influencias`, `engastes`).
- Arquivo em kebab-case (`copiar-item.ts`), componente Vue em PascalCase (`CartaoItem.vue`).
- Tokens CSS com os mesmos nomes do `lawllit.css` (`--fundo`, `--superficie`, `--destaque`,
  `--texto-suave`). Cor nova entra como token, nunca solta no componente.
- Sem CSS inline e sem framework de CSS. Estilo do componente em `<style scoped>`.
- 4 espaços, CRLF, conforme o `.editorconfig`.
- **Sem doc-comment** (`/** */`). Não existe consumidor externo lendo IntelliSense.

### Comentários

Comentário explica o **porquê** de uma decisão que não é óbvia lendo o código. Nada que
repita o que a linha já diz.

**O que cabe em uma linha fica em uma linha.** Duas só quando são dois fatos distintos que
realmente não cabem. Três nunca.

## Leitor de item

- **A ordem dos blocos é a regra.** Propriedades e requisitos vêm antes do `Item Level`,
  modificadores depois. Não manter lista de nomes de propriedade para separar os blocos.
- **Último bloco do único é ambientação** e sai.
- **Bloco em que toda linha termina com ponto é instrução de uso** e sai.
- **Todo bug de leitura vira teste.** O texto copiado entra em `test/itens/<jogo>/` e ganha
  um caso em `test/ler-item.test.ts`.

## Trade

- **Erro previsível volta como `Resultado`** (`compartilhado/resultado.ts`), com a mensagem pronta para
  a tela. Limite atingido, API fora e busca recusada são previsíveis. Bug de código continua estourando.
- **Limite lido dos cabeçalhos `X-Rate-Limit-Ip`** a cada resposta, por política (busca, fetch, dados).
  Espera curta é absorvida, acima de 10s vira mensagem. Nunca tentar de novo antes do `Retry-After`.
- **Filtro começa com a porcentagem das configurações** (padrão 90%). Implícito, encantamento e craftado começam desligados.
- **Único busca pelo nome**, sem filtro de mod.
- **Cache de stats, bases e ligas por 24h** em `%APPDATA%/PoE Price Overlay/cache`. Cache vencido
  ainda serve quando a API falha.
- **O overlay só abre endereço de `https://www.pathofexile.com/`.** O main confere antes do `openExternal`.
- **Objeto reativo do Vue não passa no IPC.** Usar `paraIpc` antes de `invoke`.
- `EXEMPLO_AO_ABRIR=<chave>` abre um item de `main/itens-exemplo.ts` na subida (`poe1-raro`,
  `poe1-moeda`, `poe2-raro`, `poe2-moeda`) ou a tela de configurações (`configuracoes`), só fora
  do app empacotado.

## poe.ninja

- Endpoint `/{poe1|poe2}/api/economy/exchange/current/overview?league=&type=`. O antigo `/api/data/...`
  não existe mais (dezembro de 2026).
- **Moeda base muda por jogo**: chaos no PoE 1, divine no PoE 2. A taxa da outra moeda vem no `core.rates`.
- **Só item que não é mágico, raro nem único** é cotado pelo nome. Achou, o trade espera o jogador pedir.
- Categorias em `CATEGORIAS` de `main/ninja/cotacoes-ninja.ts`. Categoria que falha é pulada.
- Tabela em memória por 15 minutos. Falhou, usa a vencida. Nunca carregou, o trade assume.
- A liga é a mesma escolhida para o trade, os nomes batem nos dois serviços.

## Configurações

- Arquivo `configuracoes.json` na pasta de dados do app, lido uma vez na subida e mantido em memória
  (`main/configuracoes.ts`). Quem usa lê `obterConfiguracoes()` na hora, então salvar vale sem reiniciar.
- **O main valida antes de gravar** (`validar` em `main/index.ts`), porque o hook de teclado lê o
  arquivo e não pode receber tecla que o uiohook não conhece.
- Liga vazia significa automática: a chave sai do arquivo em vez de guardar o nome.
- Atalho com letra ou número exige `Ctrl` ou `Alt`. `Ctrl+C` é recusado, é a tecla que o app manda.
- A tela de configurações é o mesmo `index.html` do overlay, aberto com `#configuracoes`.
- Estilo usado por mais de uma tela fica em `renderer/src/estilos/componentes.css`.

## Distribuição

- `npm run dist` gera instalador (nsis) e portátil em `release/`. Tag `v*` no GitHub roda o
  `.github/workflows/release.yml`, que publica os dois num release em rascunho.
- **Atualização automática só no instalado.** Em desenvolvimento e no portátil (`PORTABLE_EXECUTABLE_DIR`)
  o `electron-updater` nem inicia. Erro de atualização é silencioso, nunca vira janela no jogo.
- Com o repositório privado a atualização não acha os releases. Ela passa a funcionar quando ficar público.
- Os módulos nativos ficam fora do asar (`asarUnpack`) e não são recompilados (`npmRebuild: false`),
  os dois já trazem binário pronto por plataforma.

## Módulos nativos

`uiohook-napi` (hook de teclado) e `koffi` (chamada à `user32.dll`) precisam de script de
instalação. Eles estão liberados em `allowScripts` no `package.json`. Pacote nativo novo
entra ali, um por um.

## Entrega

- **README e descrição do repositório em inglês**, no estilo do lawllit: tudo minúsculo,
  seções `**// assunto**`, explicando decisões e não listando arquivo.
- **Commit em inglês**, conventional minúsculo (`feat: item reader for poe 1 and 2`), depois
  tópicos técnicos `- <arquivo>: <o que mudou>`, também em inglês. Sem linha de co-autoria.
- **Autor é `Lucas Paineli Gimenes <99967799+paiineli@users.noreply.github.com>`**, já no git
  local deste repositório. Nunca o e-mail corporativo, que no GitHub aparece como TechNomad77.
- **Commit direto na `main` é permitido, depois de perguntar.**
- **Push nunca sem o Lucas pedir.** Commit e push são dois pedidos separados.
- **Uma mudança, um commit.** Antes de commitar, procurar todas as pontas: apagar ou
  renomear qualquer coisa exige um `grep` pelo nome dela no repositório inteiro.
