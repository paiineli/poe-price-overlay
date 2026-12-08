<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { NOME_JOGO, type Jogo } from '@compartilhado/jogo'
import { escolherExibicao, type Mercado } from '@compartilhado/ninja'
import { formatarQuantia, formatarValor, siglaMoeda } from '../formatacao'

const props = defineProps<{ jogoInicial: Jogo }>()

const JOGOS: Jogo[] = ['poe1', 'poe2']

const jogo = ref<Jogo>(props.jogoInicial)
const mercado = ref<Mercado | null>(null)
const carregando = ref(false)
const mensagemErro = ref('')

onMounted(carregar)
watch(jogo, carregar)

async function carregar(): Promise<void> {
    const pedido = jogo.value
    carregando.value = true
    mensagemErro.value = ''
    const resposta = await window.overlay.obterMercado(pedido)
    // Trocou de jogo no meio do caminho, a resposta já não vale.
    if (pedido !== jogo.value) return
    carregando.value = false

    if (resposta.sucesso) mercado.value = resposta.valor
    else mensagemErro.value = resposta.mensagem
}
</script>

<template>
    <div class="abas abas-jogo">
        <button v-for="opcao in JOGOS" :key="opcao" type="button" class="aba" :aria-pressed="jogo === opcao" @click="jogo = opcao">
            {{ NOME_JOGO[opcao] }}
        </button>
    </div>

    <div v-if="carregando" class="carregando" role="progressbar" aria-label="Carregando cotações"></div>
    <p v-if="mensagemErro" class="mensagem mensagem-erro">{{ mensagemErro }}</p>

    <template v-if="mercado && !carregando">
        <div class="cartao cambio surgir">
            <span class="rotulo">câmbio do dia</span>
            <p class="cambio-valor numero">
                1 {{ siglaMoeda(mercado.cambio.de) }} <span class="cambio-igual">=</span>
                {{ formatarQuantia(mercado.cambio.quantia) }} {{ siglaMoeda(mercado.cambio.para) }}
            </p>
            <p class="cambio-legenda">poe.ninja · {{ mercado.liga }}</p>
        </div>

        <ul v-if="mercado.moedas.length" class="moedas cartao surgir">
            <li v-for="moeda in mercado.moedas" :key="moeda.nome" class="moeda">
                <span class="moeda-nome">{{ moeda.nome }}</span>
                <span class="moeda-valor">{{ formatarValor(escolherExibicao(moeda, moeda.valor)[0]) }}</span>
                <span class="moeda-conversao">{{ formatarValor(escolherExibicao(moeda, moeda.valor)[1]) }}</span>
            </li>
        </ul>
        <p v-else class="vazio">O poe.ninja ainda não tem cotação de moedas nessa liga.</p>
    </template>
</template>

<style scoped>
.cambio-valor {
    margin: 6px 0 0;
    font-size: 1.75rem;
    line-height: 1.1;
}

.cambio-igual {
    color: var(--destaque-texto);
}

.cambio-legenda {
    margin: 4px 0 0;
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

.moedas {
    margin: 0;
    padding: 2px 14px;
    list-style: none;
}

.moeda {
    display: flex;
    align-items: baseline;
    gap: 10px;
    padding: 9px 0;
    border-top: 1px solid var(--borda);
    font-size: 0.8125rem;
}

.moeda:first-child {
    border-top: 0;
}

.moeda-nome {
    flex: 1;
    color: var(--raridade-moeda);
}

.moeda-valor {
    font-weight: 700;
    color: var(--destaque-texto);
    font-variant-numeric: tabular-nums;
}

.moeda-conversao {
    width: 72px;
    font-size: 0.6875rem;
    color: var(--texto-suave);
    text-align: right;
    font-variant-numeric: tabular-nums;
}
</style>
