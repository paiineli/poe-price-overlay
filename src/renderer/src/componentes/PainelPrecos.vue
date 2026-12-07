<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Item } from '@compartilhado/item'
import type { Jogo } from '@compartilhado/jogo'
import type { CotacaoNinja } from '@compartilhado/ninja'
import type { FiltroModificador, ResultadoBusca } from '@compartilhado/trade'
import { paraIpc } from '../formatacao'
import CartaoCotacao from './CartaoCotacao.vue'
import ListaAnuncios from './ListaAnuncios.vue'
import ListaFiltros from './ListaFiltros.vue'

const props = defineProps<{ jogo: Jogo; item: Item }>()
const emit = defineEmits<{ filtrosProntos: [quantidade: number] }>()

// 'cotado' é quando o poe.ninja já deu o preço e o trade fica esperando o jogador pedir.
type Estado = 'preparando' | 'cotado' | 'buscando' | 'pronto' | 'erro'

const estado = ref<Estado>('preparando')
const liga = ref('')
const filtros = ref<FiltroModificador[]>([])
const cotacao = ref<CotacaoNinja | null>(null)
const resultado = ref<ResultadoBusca | null>(null)
const mensagemErro = ref('')

// O painel é recriado a cada item copiado. Resposta que chega depois disso é de um item velho.
let montado = true
onBeforeUnmount(() => (montado = false))

onMounted(async () => {
    const preparada = await window.overlay.prepararConsulta(props.jogo, paraIpc(props.item))
    if (!montado) return
    if (!preparada.sucesso) return mostrarErro(preparada.mensagem)

    liga.value = preparada.valor.liga
    filtros.value = preparada.valor.filtros
    cotacao.value = preparada.valor.cotacao
    emit('filtrosProntos', filtros.value.length)

    if (cotacao.value) estado.value = 'cotado'
    else await buscar()
})

async function buscar(): Promise<void> {
    estado.value = 'buscando'
    const resposta = await window.overlay.buscarPrecos(paraIpc({ jogo: props.jogo, liga: liga.value, item: props.item, filtros: filtros.value }))
    if (!montado) return
    if (!resposta.sucesso) return mostrarErro(resposta.mensagem)

    resultado.value = resposta.valor
    estado.value = 'pronto'
}

function mostrarErro(mensagem: string): void {
    mensagemErro.value = mensagem
    estado.value = 'erro'
}

function abrirNoSite(): void {
    if (resultado.value) window.overlay.abrirNoSite(resultado.value.enderecoSite)
}
</script>

<template>
    <section class="precos">
        <header class="precos-topo">
            <h2 class="precos-titulo">preços</h2>
            <span v-if="liga" class="precos-liga">{{ liga }}</span>
        </header>

        <CartaoCotacao v-if="cotacao" :cotacao="cotacao" />
        <ListaFiltros v-if="filtros.length" :filtros="filtros" />

        <p v-if="estado === 'preparando'" class="mensagem">Carregando preços...</p>
        <p v-else-if="estado === 'buscando'" class="mensagem">Buscando anúncios...</p>
        <p v-else-if="estado === 'erro'" class="mensagem mensagem-erro">{{ mensagemErro }}</p>

        <template v-else-if="resultado">
            <p class="precos-total">
                {{ resultado.total === 0 ? 'Nenhum anúncio online. Desmarque algum filtro e busque de novo.' : `${resultado.total} anúncios online, os mais baratos:` }}
            </p>
            <ListaAnuncios v-if="resultado.anuncios.length" :anuncios="resultado.anuncios" />
        </template>

        <footer class="precos-acoes">
            <button type="button" class="botao" :disabled="estado === 'preparando' || estado === 'buscando'" @click="buscar">
                {{ resultado ? 'buscar de novo' : 'buscar no trade' }}
            </button>
            <button type="button" class="botao botao-destaque" :disabled="!resultado" @click="abrirNoSite">abrir no trade</button>
        </footer>
    </section>
</template>

<style scoped>
.precos {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 14px;
    border-top: 1px solid var(--borda);
}

.precos-topo {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
}

.precos-titulo {
    margin: 0;
    font-family: var(--fonte-titulo);
    font-size: 0.9375rem;
    font-weight: 700;
}

.precos-liga {
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.precos-total {
    margin: 0;
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.mensagem {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--texto-suave);
}

.mensagem-erro {
    padding: 10px 12px;
    border-radius: var(--raio-pequeno);
    background: var(--erro-suave);
    color: var(--erro);
}

.precos-acoes {
    display: flex;
    gap: 8px;
}

.botao {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid var(--borda);
    border-radius: var(--raio-pequeno);
    background: var(--superficie-2);
    font-size: 0.8125rem;
    transition: border-color var(--transicao), opacity var(--transicao);
}

.botao:hover:not(:disabled) {
    border-color: var(--borda-forte);
}

.botao:disabled {
    opacity: 0.5;
    cursor: default;
}

.botao-destaque {
    border-color: transparent;
    background: var(--destaque);
    color: var(--sobre-destaque);
    font-weight: 600;
}

.botao-destaque:hover:not(:disabled) {
    border-color: transparent;
}
</style>
