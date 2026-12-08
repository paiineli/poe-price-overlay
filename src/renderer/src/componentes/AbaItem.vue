<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Item } from '@compartilhado/item'
import type { Jogo } from '@compartilhado/jogo'
import { escolherExibicao, type CotacaoNinja } from '@compartilhado/ninja'
import type { FiltroItem, FiltroModificador, ResultadoBusca } from '@compartilhado/trade'
import { formatarPreco, formatarValor, paraIpc } from '../formatacao'
import CartaoCotacao from './CartaoCotacao.vue'
import CartaoItem from './CartaoItem.vue'
import Icone from './Icone.vue'
import ListaAnuncios from './ListaAnuncios.vue'
import ListaFiltros from './ListaFiltros.vue'

const props = defineProps<{ jogo: Jogo; item: Item }>()
// O preço resumido vai para o histórico, para dar para rever sem copiar o item de novo.
const emit = defineEmits<{ preco: [texto: string] }>()

// Tempo para o jogador terminar de mexer nos filtros antes de a busca sair. Poupa o limite do trade.
const ESPERA_FILTRO_MS = 700

const preparando = ref(true)
const buscando = ref(false)
const liga = ref('')
const filtros = ref<FiltroModificador[]>([])
const filtrosItem = ref<FiltroItem[]>([])
const cotacao = ref<CotacaoNinja | null>(null)
const resultado = ref<ResultadoBusca | null>(null)
const mensagemErro = ref('')

// A aba é recriada a cada item copiado. Resposta que chega depois disso é de um item velho.
let montado = true
// Cada busca ganha um número. Só a mais recente pode mexer na tela.
let ultimaBusca = 0
let agendada: ReturnType<typeof setTimeout> | undefined
// Watch criado depois de um await não é desligado sozinho pelo Vue.
let pararObservacao: (() => void) | undefined

onBeforeUnmount(() => {
    montado = false
    clearTimeout(agendada)
    pararObservacao?.()
})

onMounted(async () => {
    const preparada = await window.overlay.prepararConsulta(props.jogo, paraIpc(props.item))
    if (!montado) return
    preparando.value = false
    if (!preparada.sucesso) {
        mensagemErro.value = preparada.mensagem
        return
    }

    liga.value = preparada.valor.liga
    filtros.value = preparada.valor.filtros
    filtrosItem.value = preparada.valor.filtrosItem
    cotacao.value = preparada.valor.cotacao

    // O preço do poe.ninja já responde, e o trade só busca se o jogador pedir.
    if (cotacao.value) {
        const [valor] = escolherExibicao(cotacao.value, cotacao.value.valor)
        emit('preco', formatarValor(valor))
    } else {
        buscar()
    }

    // Criado depois da carga, para a própria carga não disparar uma segunda busca.
    pararObservacao = watch([filtros, filtrosItem], agendarBusca, { deep: true })
})

function agendarBusca(): void {
    clearTimeout(agendada)
    agendada = setTimeout(buscar, ESPERA_FILTRO_MS)
}

async function buscar(): Promise<void> {
    const numero = ++ultimaBusca
    buscando.value = true
    mensagemErro.value = ''

    const pedido = { jogo: props.jogo, liga: liga.value, item: props.item, filtros: filtros.value, filtrosItem: filtrosItem.value }
    const resposta = await window.overlay.buscarPrecos(paraIpc(pedido))
    if (!montado || numero !== ultimaBusca) return
    buscando.value = false

    if (!resposta.sucesso) {
        mensagemErro.value = resposta.mensagem
        return
    }
    resultado.value = resposta.valor
    if (!cotacao.value && resumo.value) emit('preco', resumo.value.maisBarato)
}

// Os anúncios vêm do mais barato para o mais caro. O típico é a mediana na moeda que mais aparece.
const resumo = computed(() => {
    const comPreco = (resultado.value?.anuncios ?? []).filter((anuncio) => anuncio.valor !== null && anuncio.moeda !== null)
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

function alternarFiltroItem(filtro: FiltroItem): void {
    filtro.ativo = !filtro.ativo
}

function abrirNoSite(): void {
    if (resultado.value) window.overlay.abrirLink(resultado.value.enderecoSite)
}
</script>

<template>
    <CartaoItem :item="item" :mostrar-modificadores="!filtros.length">
        <div v-if="filtrosItem.length" class="chips">
            <button
                v-for="filtro in filtrosItem"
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

    <CartaoCotacao v-if="cotacao" :cotacao="cotacao" />
    <ListaFiltros v-if="filtros.length" :filtros="filtros" />

    <div v-if="preparando || buscando" class="carregando" role="progressbar" aria-label="Buscando preços"></div>
    <p v-if="mensagemErro" class="mensagem mensagem-erro">{{ mensagemErro }}</p>

    <template v-if="resultado">
        <div v-if="resumo" class="resumo surgir">
            <div class="cartao resumo-item">
                <span class="numero resumo-valor">{{ resumo.maisBarato }}</span>
                <span class="resumo-rotulo">mais barato</span>
            </div>
            <div class="cartao resumo-item">
                <span class="numero resumo-valor">{{ resumo.tipico }}</span>
                <span class="resumo-rotulo">típico</span>
            </div>
            <div class="cartao resumo-item">
                <span class="numero resumo-valor">{{ resultado.total }}</span>
                <span class="resumo-rotulo">anúncios online</span>
            </div>
        </div>
        <p v-else class="vazio">Nenhum anúncio online com esses filtros. Desligue algum e a busca roda de novo.</p>

        <ListaAnuncios v-if="resultado.anuncios.length" :anuncios="resultado.anuncios" class="surgir" />
    </template>

    <div v-if="!preparando" class="acoes">
        <button v-if="cotacao && !resultado" type="button" class="botao" :disabled="buscando" @click="buscar">ver anúncios no trade</button>
        <button v-if="resultado" type="button" class="botao" @click="abrirNoSite">
            <Icone nome="abrir" :tamanho="13" />
            abrir no trade
        </button>
        <span v-if="liga" class="acoes-liga">{{ liga }}</span>
    </div>
</template>

<style scoped>
.resumo {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
}

.resumo-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px;
}

.resumo-valor {
    font-size: 1.125rem;
    line-height: 1.1;
}

.resumo-rotulo {
    font-size: 0.65625rem;
    color: var(--texto-suave);
}

.acoes {
    display: flex;
    align-items: center;
    gap: 8px;
}

.acoes-liga {
    margin-left: auto;
    font-size: 0.6875rem;
    color: var(--texto-suave);
}
</style>
