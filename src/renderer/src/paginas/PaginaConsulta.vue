<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { escolherExibicao } from '@compartilhado/ninja'
import type { FiltroItem } from '@compartilhado/trade'
import CartaoItem from '../componentes/CartaoItem.vue'
import Icone from '../componentes/Icone.vue'
import ListaAnuncios from '../componentes/ListaAnuncios.vue'
import ListaFiltros from '../componentes/ListaFiltros.vue'
import type { ConsultaAtual } from '../consulta'
import { estado } from '../estado'
import { formatarPreco, formatarValor, paraIpc } from '../formatacao'

// A consulta é um objeto reativo do App. A página escreve nele de propósito, para filtros e resultado
// sobreviverem à troca de página e à volta pelo histórico.
const props = defineProps<{ consulta: ConsultaAtual }>()
const emit = defineEmits<{ abrirBulk: [] }>()

const buscando = ref(false)
const mensagemErro = ref('')
// Retrato dos filtros na última busca. Diferente do atual quer dizer que o resultado na tela ficou velho.
const filtrosBuscados = ref('')

const agora = ref(Date.now())
const relogio = setInterval(() => (agora.value = Date.now()), 500)
onBeforeUnmount(() => clearInterval(relogio))

const item = computed(() => props.consulta.payload.item)
const preparada = computed(() => props.consulta.preparada)

const segundosBloqueado = computed(() => {
    const liberaEm = estado.limite?.liberaEm
    return liberaEm && liberaEm > agora.value ? Math.ceil((liberaEm - agora.value) / 1000) : 0
})

const usoLimite = computed(() => {
    const limite = estado.limite
    if (!limite || limite.maximo === 0) return null
    return { ...limite, porcentagem: Math.min(100, (limite.usadas / limite.maximo) * 100) }
})

const retratoFiltros = computed(() => JSON.stringify([preparada.value?.filtros, preparada.value?.filtrosItem]))
const resultadoVelho = computed(() => Boolean(props.consulta.resultado) && filtrosBuscados.value !== '' && filtrosBuscados.value !== retratoFiltros.value)
const filtrosAtivos = computed(() => preparada.value?.filtros.filter((filtro) => filtro.ativo).length ?? 0)

const cotacao = computed(() => {
    const atual = preparada.value?.cotacao
    return atual ? escolherExibicao(atual, atual.valor) : null
})

// Os anúncios vêm do mais barato para o mais caro. O típico é a mediana na moeda que mais aparece.
const resumo = computed(() => {
    const comPreco = (props.consulta.resultado?.anuncios ?? []).filter((anuncio) => anuncio.valor !== null && anuncio.moeda !== null)
    if (comPreco.length === 0) return null

    const contagem = new Map<string, number>()
    for (const anuncio of comPreco) contagem.set(anuncio.moeda!, (contagem.get(anuncio.moeda!) ?? 0) + 1)
    const moedaComum = [...contagem.entries()].sort((a, b) => b[1] - a[1])[0][0]
    const valores = comPreco.filter((anuncio) => anuncio.moeda === moedaComum).map((anuncio) => anuncio.valor!)

    return {
        maisBarato: formatarPreco(comPreco[0].valor, comPreco[0].moeda),
        tipico: formatarPreco(valores[Math.floor(valores.length / 2)], moedaComum)
    }
})

// A busca só sai no clique. Filtro mexido não dispara nada, o que poupa o limite do trade.
async function buscar(): Promise<void> {
    const atual = preparada.value
    if (!atual || !item.value || buscando.value) return
    buscando.value = true
    mensagemErro.value = ''
    const retrato = retratoFiltros.value

    const pedido = { jogo: props.consulta.payload.jogo, liga: atual.liga, item: item.value, filtros: atual.filtros, filtrosItem: atual.filtrosItem }
    // Mesmo que outro item chegue no meio, o resultado vai para a consulta que pediu e fica no histórico.
    const resposta = await window.overlay.buscarPrecos(paraIpc(pedido))
    buscando.value = false

    if (!resposta.sucesso) {
        mensagemErro.value = resposta.mensagem
        return
    }
    const consulta = props.consulta
    consulta.resultado = resposta.valor
    filtrosBuscados.value = retrato
    if (resumo.value) consulta.preco = resumo.value.maisBarato
}

function alternarFiltroItem(filtro: FiltroItem): void {
    filtro.ativo = !filtro.ativo
}

function abrirNoSite(): void {
    if (props.consulta.resultado) window.overlay.abrirLink(props.consulta.resultado.enderecoSite)
}
</script>

<template>
    <div v-if="!item" class="pagina">
        <p class="mensagem mensagem-erro">{{ consulta.payload.erroLeitura }}</p>
        <!-- Com o texto bruto à mão, dá para mandar o item que falhou e ele virar teste. -->
        <details class="cartao texto-bruto" open>
            <summary>texto copiado</summary>
            <pre class="texto-bruto-conteudo">{{ consulta.payload.texto }}</pre>
        </details>
    </div>

    <div v-else class="pagina pagina-colunas">
        <section class="coluna">
            <CartaoItem :item="item" :mostrar-modificadores="!preparada?.filtros.length">
                <div v-if="preparada?.filtrosItem.length" class="chips">
                    <button
                        v-for="filtro in preparada.filtrosItem"
                        :key="filtro.chave"
                        type="button"
                        class="chip"
                        :class="{ 'chip-erro': filtro.chave === 'corrompido' && item.corrompido && filtro.ativo }"
                        :aria-pressed="filtro.ativo"
                        @click="alternarFiltroItem(filtro)"
                    >
                        {{ filtro.rotulo }}
                    </button>
                </div>
            </CartaoItem>

            <div v-if="cotacao" class="cartao ninja surgir">
                <div class="cabecalho-cartao">
                    <h2>poe.ninja</h2>
                    <button type="button" class="botao botao-pequeno" @click="emit('abrirBulk')">
                        <Icone nome="bulk" :tamanho="13" />
                        ver proporção
                    </button>
                </div>
                <p class="numero ninja-valor">{{ formatarValor(cotacao[0]) }}</p>
                <p class="ninja-conversao">≈ {{ formatarValor(cotacao[1]) }} cada</p>
            </div>

            <div v-if="consulta.preparando" class="carregando" role="progressbar" aria-label="Preparando a consulta"></div>
            <p v-if="consulta.erro" class="mensagem mensagem-erro">{{ consulta.erro }}</p>

            <div v-if="preparada?.filtros.length" class="cartao surgir">
                <div class="cabecalho-cartao">
                    <h2>filtros</h2>
                    <span class="selo">{{ filtrosAtivos }} de {{ preparada.filtros.length }} ativos</span>
                </div>
                <ListaFiltros :filtros="preparada.filtros" />
            </div>
        </section>

        <section class="coluna">
            <div class="cartao busca">
                <div class="busca-acoes">
                    <button
                        type="button"
                        class="botao botao-primario busca-botao"
                        :disabled="!preparada || buscando || segundosBloqueado > 0"
                        @click="buscar"
                    >
                        <Icone nome="busca" :tamanho="15" />
                        <template v-if="buscando">buscando...</template>
                        <template v-else-if="segundosBloqueado">liberado em {{ segundosBloqueado }}s</template>
                        <template v-else>{{ consulta.resultado ? 'buscar de novo' : 'buscar no trade' }}</template>
                    </button>
                    <button type="button" class="botao" :disabled="!consulta.resultado" title="Abrir a mesma busca no site do trade" @click="abrirNoSite">
                        <Icone nome="abrir" :tamanho="13" />
                        abrir no site
                    </button>
                </div>

                <div v-if="usoLimite" class="limite">
                    <div class="limite-barra">
                        <span class="limite-cheio" :class="{ 'limite-perto': usoLimite.porcentagem >= 75 }" :style="{ '--porcentagem': `${usoLimite.porcentagem}%` }"></span>
                    </div>
                    <span class="limite-texto">{{ usoLimite.usadas }} de {{ usoLimite.maximo }} buscas em {{ usoLimite.periodoS }}s</span>
                </div>

                <p v-if="resultadoVelho" class="busca-aviso">Os filtros mudaram. Clique em buscar de novo para atualizar os preços.</p>
                <p v-else-if="!consulta.resultado && !buscando" class="busca-aviso">
                    Ajuste os filtros à esquerda e clique em buscar. Nada sai para o trade antes do clique.
                </p>
            </div>

            <div v-if="buscando" class="carregando" role="progressbar" aria-label="Buscando preços"></div>
            <p v-if="mensagemErro" class="mensagem mensagem-erro">{{ mensagemErro }}</p>

            <template v-if="consulta.resultado">
                <div v-if="resumo" class="resumo surgir" :class="{ 'resumo-velho': resultadoVelho }">
                    <div class="cartao resumo-item">
                        <span class="numero resumo-valor resumo-destaque">{{ resumo.maisBarato }}</span>
                        <span class="resumo-rotulo">mais barato</span>
                    </div>
                    <div class="cartao resumo-item">
                        <span class="numero resumo-valor">{{ resumo.tipico }}</span>
                        <span class="resumo-rotulo">típico</span>
                    </div>
                    <div class="cartao resumo-item">
                        <span class="numero resumo-valor">{{ consulta.resultado.total }}</span>
                        <span class="resumo-rotulo">anúncios disponíveis</span>
                    </div>
                </div>
                <p v-else class="vazio">Nenhum anúncio disponível com esses filtros. Desligue algum e busque de novo.</p>

                <div v-if="consulta.resultado.anuncios.length" class="cartao surgir" :class="{ 'resumo-velho': resultadoVelho }">
                    <div class="cabecalho-cartao">
                        <h2>anúncios</h2>
                        <span class="selo">{{ preparada?.liga }}</span>
                    </div>
                    <ListaAnuncios :anuncios="consulta.resultado.anuncios" />
                </div>
            </template>
        </section>
    </div>
</template>

<style scoped>
.ninja-valor {
    margin: 0;
    font-size: 1.75rem;
    line-height: 1.1;
    color: var(--destaque-texto);
}

.ninja-conversao {
    margin: 2px 0 0;
    font-size: 0.8125rem;
    color: var(--texto-suave);
}

.busca {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.busca-acoes {
    display: flex;
    gap: 8px;
}

.busca-botao {
    flex: 1;
    min-height: 44px;
    font-size: 0.875rem;
}

.busca-aviso {
    margin: 0;
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.limite {
    display: flex;
    align-items: center;
    gap: 10px;
}

.limite-barra {
    flex: 1;
    height: 6px;
    border-radius: 999px;
    background: var(--superficie-2);
    overflow: hidden;
}

.limite-cheio {
    display: block;
    width: var(--porcentagem);
    height: 100%;
    border-radius: inherit;
    background: var(--ok);
    transition: width 400ms ease;
}

.limite-perto {
    background: var(--espera);
}

.limite-texto {
    font-size: 0.6875rem;
    color: var(--texto-suave);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.resumo {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}

.resumo-item {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.resumo-valor {
    font-size: 1.375rem;
    line-height: 1.1;
}

.resumo-destaque {
    color: var(--destaque-texto);
}

.resumo-rotulo {
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

/* Resultado de filtros antigos continua visível, só apagado, para o jogador comparar antes de buscar de novo. */
.resumo-velho {
    opacity: 0.5;
}

.texto-bruto summary {
    font-size: 0.75rem;
    color: var(--texto-suave);
    cursor: pointer;
}

.texto-bruto-conteudo {
    margin: 10px 0 0;
    font-family: var(--fonte-codigo);
    font-size: 0.75rem;
    white-space: pre-wrap;
    user-select: text;
}
</style>
