<h1 align="center">
  <img src="../assets/icon.png" alt="PoE Price Overlay" width="64" valign="middle" /> PoE Price Overlay
</h1>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-08C?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Electron-08C?style=flat&logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/Vue_3-08C?style=flat&logo=vuedotjs&logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/Windows-4493F8?style=flat-square" alt="Plataforma: Windows" />
  <img src="https://img.shields.io/badge/Path_of_Exile-1_%26_2-4493F8?style=flat-square" alt="Path of Exile 1 e 2" />
</p>

<p align="center">
  <sub><a href="../../README.md">English</a> · Português</sub>
</p>

<h2 align="center">Saiba quanto vale antes de vender pro NPC.</h2>

<p align="center">
  O PoE Price Overlay dá o preço de qualquer item de Path of Exile 1 ou 2 com um atalho. Passe o mouse no item, aperte <code>Ctrl+D</code> e os anúncios mais baratos do trade, ou a cotação do poe.ninja, abrem ao lado do inventário. Ele só lê o texto que o próprio jogo copia, então joga dentro das regras da GGG.
</p>

<h3 align="center"><a href="https://github.com/paiineli/poe-price-overlay/releases/latest"><ins>Baixar para Windows</ins></a> &nbsp;·&nbsp; <a href="#como-começar"><ins>Como começar →</ins></a></h3>

<p align="center">
  <!-- TODO: capturar o app aberto na metade esquerda da tela por cima do jogo, com um item raro e os anúncios -->
  <img src="../assets/readme-hero.png" alt="PoE Price Overlay aberto ao lado do jogo, mostrando uma armadura rara, os filtros de modificador e os vinte anúncios mais baratos do trade" width="960" />
</p>

## Recursos

<table>
<tr>
<td width="50%" valign="middle">

### Uma tecla, um preço

O `Ctrl+D` manda um único `Ctrl+Alt+C` ao jogo, lê o item e abre o app na metade esquerda da tela sem roubar o foco. O próximo aperto troca o item na hora.

</td>
<td>
<!-- TODO: capturar o fluxo do atalho, item com o mouse em cima no jogo e o app abrindo ao lado do inventário -->
<img src="../assets/readme-features/price-check.gif" alt="Um item com o mouse em cima no jogo e o app abrindo à esquerda com o preço" />
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Filtros na sua mão

Cada modificador vira um filtro a 90% do valor, com tier e prefixo ou sufixo vindos do texto avançado. Nada sai para o trade antes do clique em buscar, e o limite de requisições fica na tela.

</td>
<td>
<!-- TODO: capturar a página de consulta com os filtros de modificador, os chips do item e a barra do limite -->
<img src="../assets/readme-features/filters.png" alt="Filtros de modificador com selo de tier, campos de mínimo e máximo e a barra do limite do trade abaixo do botão de buscar" />
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Proporção do bulk, do jeito que a troca mostra

Moeda, fragmento, carta e runa pulam o trade e ganham a cotação do poe.ninja como proporção do Currency Exchange: `17,6 : 1 c` para item barato, `1 : 211 c` para uma divine.

</td>
<td>
<!-- TODO: capturar a página de bulk com uma moeda copiada e a tabela de proporções do dia -->
<img src="../assets/readme-features/bulk.png" alt="Página de bulk mostrando quanto você quer e quanto paga por uma moeda copiada, ao lado da tabela de proporções do dia" />
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### O mercado do dia num relance

A página de moedas mostra a troca grande (`1 div = 211 c`) e quanto valem os orbes caros, nos dois jogos, na liga em que você joga.

</td>
<td>
<!-- TODO: capturar a página de moedas do PoE 1 -->
<img src="../assets/readme-features/currency.png" alt="Página de moedas com a taxa de divine para chaos e uma tabela das moedas caras" />
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Histórico sem buscar de novo

As últimas trinta consultas ficam na página de histórico com o preço encontrado. Um clique reabre o item com filtros e anúncios, sem gastar requisição no trade.

</td>
<td>
<!-- TODO: capturar a página de histórico com alguns itens consultados -->
<img src="../assets/readme-features/history.png" alt="Página de histórico listando os itens consultados com jogo, preço e horário" />
</td>
</tr>
</table>

**Também vem junto:**

- **Regras em primeiro lugar**: nada de ler memória ou tela, e o atalho fica quieto fora do jogo, então `Ctrl+D` no navegador continua sendo favorito.
- **Limite lido, não chutado**: as regras `X-Rate-Limit-Ip` de cada resposta ditam o ritmo, e uma espera longa vira mensagem em vez de janela travada.
- **Whisper na área de transferência**: cada anúncio copia a mensagem para o vendedor, pronta para colar no chat. O app nunca digita no jogo.
- **Liga no piloto automático**: a liga de desafio atual é escolhida sozinha, e uma liga escolhida que acaba volta para ela.
- **Dados do trade em cache por um dia**: stats, bases e ligas aguentam a API fora do ar.
- **Atualiza sozinho**: versão nova achada na abertura desce numa janelinha e reinicia o app. Sem pedir administrador.

---

## Feito com

<kbd><img src="https://cdn.simpleicons.org/electron" width="16" valign="middle" /> Electron</kbd>&nbsp;
<kbd><img src="https://cdn.simpleicons.org/typescript" width="16" valign="middle" /> TypeScript</kbd>&nbsp;
<kbd><img src="https://cdn.simpleicons.org/vuedotjs" width="16" valign="middle" /> Vue 3</kbd>&nbsp;
<kbd><img src="https://cdn.simpleicons.org/vite" width="16" valign="middle" /> electron-vite</kbd>&nbsp;
<kbd><img src="https://cdn.simpleicons.org/vitest" width="16" valign="middle" /> Vitest</kbd>

## Como começar

Baixe o instalador em [releases](https://github.com/paiineli/poe-price-overlay/releases/latest) e rode. Ele instala para o usuário atual e se mantém atualizado. O SmartScreen pode avisar na primeira vez, as builds não são assinadas.

Rode o jogo em **tela cheia em janela** (windowed fullscreen), a tela cheia exclusiva desenha por cima de qualquer overlay. Depois passe o mouse num item e aperte `Ctrl+D`. Atalho, liga e mínimo dos mods ficam na página de configurações.

Para rodar a partir do código você precisa de Windows 10 ou 11 e Node 22 ou mais novo:

```bash
npm install
npm run dev
```

## Desenvolvimento

```
src/main/           atalho, cópia do item, janela do jogo, clientes do trade e do poe.ninja
src/preload/        ponte que expõe window.overlay para a tela
src/renderer/       app em Vue 3
src/compartilhado/  leitor de item, montagem da busca no trade, tipos comuns
test/itens/         um item copiado por .txt, separado por jogo
```

```bash
npm test            # testes do leitor de item, do trade e do poe.ninja
npm run typecheck
npm run dist        # instalador em release/
```

Sem o jogo aberto, o menu da bandeja tem um item de exemplo para cada jogo. `EXEMPLO_AO_ABRIR=poe1-moeda npm run dev` abre um na subida (`poe1-raro`, `poe1-avancado`, `poe1-moeda`, `poe2-raro`, `poe2-moeda`), ou uma página (`bulk`, `moedas`, `historico`, `configuracoes`). Uma tag `v*` enviada ao GitHub gera o instalador no Actions e publica o release.

<p align="center">
  <sub>Sem vínculo com a Grinding Gear Games nem aprovação dela.</sub>
</p>
