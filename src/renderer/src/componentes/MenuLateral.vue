<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { Configuracoes, LigasDoJogo } from '@compartilhado/configuracoes'
import type { Pagina } from '@compartilhado/ipc'
import { NOME_JOGO, type Jogo } from '@compartilhado/jogo'
import { estado } from '../estado'
import { formatarQuantia, paraIpc, siglaMoeda } from '../formatacao'
import Creditos from './Creditos.vue'
import Icone, { type NomeIcone } from './Icone.vue'
import Logo from './Logo.vue'

// revisao muda quando a página de configurações salva, e a liga escolhida lá precisa aparecer aqui.
const props = defineProps<{ pagina: Pagina; jogo: Jogo; quantidadeHistorico: number; revisao: number }>()
const emit = defineEmits<{ navegar: [pagina: Pagina]; ligaAlterada: [] }>()

const ITENS: { pagina: Pagina; rotulo: string; icone: NomeIcone }[] = [
    { pagina: 'consulta', rotulo: 'consulta', icone: 'busca' },
    { pagina: 'bulk', rotulo: 'bulk', icone: 'bulk' },
    { pagina: 'moedas', rotulo: 'moedas', icone: 'moedas' },
    { pagina: 'historico', rotulo: 'histórico', icone: 'historico' },
    { pagina: 'configuracoes', rotulo: 'configurações', icone: 'configuracoes' }
]

const configuracoes = ref<Configuracoes | null>(null)
const ligas = ref<LigasDoJogo | null>(null)

const mercado = computed(() => estado.mercados[props.jogo])
const cambio = computed(() => {
    if (!mercado.value) return null
    const { de, para, quantia } = mercado.value.cambio
    return { de: siglaMoeda(de), para: siglaMoeda(para), quantia: formatarQuantia(quantia) }
})

onMounted(carregarLigas)
watch(() => [props.jogo, props.revisao], carregarLigas)

async function carregarLigas(): Promise<void> {
    configuracoes.value = await window.overlay.obterConfiguracoes()
    const resposta = await window.overlay.listarLigas(props.jogo)
    ligas.value = resposta.sucesso ? resposta.valor : null
}

async function alterarLiga(liga: string): Promise<void> {
    if (!configuracoes.value) return
    const novas = paraIpc(configuracoes.value)
    // Vazio quer dizer "acompanhar a liga atual", então a chave sai em vez de guardar o nome.
    if (liga) novas.ligas[props.jogo] = liga
    else delete novas.ligas[props.jogo]
    await window.overlay.salvarConfiguracoes(novas)
    configuracoes.value = novas
    emit('ligaAlterada')
}
</script>

<template>
    <aside class="lateral">
        <div class="lateral-marca">
            <Logo :tamanho="38" />
            <div>
                <span class="marca">poe price<span class="marca-ponto">.</span></span>
                <small class="lateral-slogan">mercado de path of exile</small>
            </div>
        </div>

        <nav class="lateral-menu">
            <button
                v-for="item in ITENS"
                :key="item.pagina"
                type="button"
                class="lateral-item"
                :aria-current="pagina === item.pagina ? 'page' : undefined"
                @click="emit('navegar', item.pagina)"
            >
                <Icone :nome="item.icone" :tamanho="16" />
                {{ item.rotulo }}
                <span v-if="item.pagina === 'historico' && quantidadeHistorico" class="lateral-contador">{{ quantidadeHistorico }}</span>
            </button>
        </nav>

        <span class="lateral-secao">liga · {{ NOME_JOGO[jogo] }}</span>
        <select
            class="campo lateral-liga"
            :value="configuracoes?.ligas[jogo] ?? ''"
            :disabled="!ligas"
            @change="alterarLiga(($event.target as HTMLSelectElement).value)"
        >
            <option value="">{{ ligas ? `automática (${ligas.automatica})` : 'carregando...' }}</option>
            <option v-for="liga in ligas?.disponiveis ?? []" :key="liga" :value="liga">{{ liga }}</option>
        </select>

        <div v-if="cambio" class="lateral-cambio">
            <span class="lateral-cambio-rotulo">câmbio do dia</span>
            <span class="numero lateral-cambio-valor">
                1 {{ cambio.de }} <span class="marca-ponto">=</span> {{ cambio.quantia }} {{ cambio.para }}
            </span>
            <span class="lateral-cambio-rotulo">poe.ninja · {{ mercado?.liga }}</span>
        </div>

        <footer class="lateral-rodape">
            <Creditos />
        </footer>
    </aside>
</template>

<style scoped>
.lateral {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 18px 14px 14px;
    border-right: 1px solid var(--borda);
    background: var(--fundo-lateral);
    overflow-y: auto;
}

.lateral-marca {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 6px 18px;
    -webkit-app-region: drag;
}

.lateral-slogan {
    display: block;
    font-size: 0.65625rem;
    color: var(--texto-suave);
}

.lateral-menu {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.lateral-item {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 10px 12px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: var(--texto-suave);
    font-size: 0.8125rem;
    font-weight: 600;
    text-align: left;
    transition: color var(--transicao), background var(--transicao);
}

.lateral-item:hover {
    color: var(--texto);
}

.lateral-item[aria-current="page"] {
    background: var(--superficie-2);
    color: var(--texto);
}

.lateral-item[aria-current="page"] svg {
    color: var(--destaque);
}

.lateral-contador {
    margin-left: auto;
    padding: 1px 7px;
    border-radius: 999px;
    background: var(--superficie-2);
    font-size: 0.65625rem;
}

.lateral-secao {
    margin: 18px 12px 8px;
    font-size: 0.625rem;
    font-weight: 700;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--texto-suave);
}

.lateral-liga {
    min-height: 38px;
}

.lateral-cambio {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-top: 10px;
    padding: 12px;
    border: 1px solid var(--borda);
    border-radius: 12px;
    background: var(--superficie);
}

.lateral-cambio-rotulo {
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

.lateral-cambio-valor {
    font-size: 1.25rem;
}

.lateral-rodape {
    margin-top: auto;
    padding: 12px 8px 0;
    border-top: 1px solid var(--borda);
}
</style>
