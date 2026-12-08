<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { CONFIGURACOES_PADRAO, descreverAtalho } from '@compartilhado/configuracoes'
import type { ItemCopiadoPayload, Pagina } from '@compartilhado/ipc'
import { NOME_JOGO, type Jogo } from '@compartilhado/jogo'
import { escolherExibicao } from '@compartilhado/ninja'
import BarraTitulo from './componentes/BarraTitulo.vue'
import Logo from './componentes/Logo.vue'
import MenuLateral from './componentes/MenuLateral.vue'
import { LIMITE_HISTORICO, type ConsultaAtual } from './consulta'
import { acompanharLimite, carregarMercado } from './estado'
import { formatarValor, paraIpc } from './formatacao'
import PaginaBulk from './paginas/PaginaBulk.vue'
import PaginaConfiguracoes from './paginas/PaginaConfiguracoes.vue'
import PaginaConsulta from './paginas/PaginaConsulta.vue'
import PaginaHistorico from './paginas/PaginaHistorico.vue'
import PaginaMoedas from './paginas/PaginaMoedas.vue'

const TITULOS: Record<Pagina, string> = {
    consulta: 'consulta de preço',
    bulk: 'troca em pilha',
    moedas: 'moedas',
    historico: 'histórico',
    configuracoes: 'configurações'
}

const pagina = ref<Pagina>('consulta')
const atual = ref<ConsultaAtual | null>(null)
const historico = ref<ConsultaAtual[]>([])
const falha = ref<string | null>(null)
const atalho = ref(descreverAtalho(CONFIGURACOES_PADRAO.atalho))
// Sobe quando as configurações são salvas, para o menu reler a liga.
const revisaoConfiguracoes = ref(0)
let proximoNumero = 1

// Sem item copiado ainda, o app mostra o PoE 1, que é o jogo testado primeiro.
const jogoAtual = computed<Jogo>(() => atual.value?.payload.jogo ?? 'poe1')

const dica = computed(() => {
    if (pagina.value !== 'consulta' && pagina.value !== 'bulk') return undefined
    const liga = atual.value?.preparada?.liga
    return liga ? `${NOME_JOGO[jogoAtual.value]} · ${liga}` : NOME_JOGO[jogoAtual.value]
})

// Cada Ctrl+D troca o item na hora, com a janela aberta ou não. Não precisa fechar antes.
window.overlay.aoCopiarItem((payload) => abrirItem(payload))

window.overlay.aoFalharItem(({ motivo }) => {
    falha.value = motivo
    pagina.value = 'consulta'
})

window.overlay.aoMostrarPagina((nova) => (pagina.value = nova))

function abrirItem(payload: ItemCopiadoPayload): void {
    const consulta = reactive<ConsultaAtual>({
        numero: proximoNumero++,
        payload,
        preparando: false,
        preparada: null,
        resultado: null,
        erro: '',
        copiadoEm: Date.now(),
        preco: null
    })
    historico.value = [consulta, ...historico.value].slice(0, LIMITE_HISTORICO)
    atual.value = consulta
    falha.value = null
    pagina.value = 'consulta'
    preparar(consulta, true)
}

// Prepara filtros, liga e preço do poe.ninja. Item com preço por nome (moeda, fragmento, carta) abre no bulk.
async function preparar(consulta: ConsultaAtual, escolherPagina: boolean): Promise<void> {
    const item = consulta.payload.item
    if (!item) return
    consulta.preparando = true
    consulta.erro = ''

    const resposta = await window.overlay.prepararConsulta(consulta.payload.jogo, paraIpc(item))
    consulta.preparando = false
    if (!resposta.sucesso) {
        consulta.erro = resposta.mensagem
        return
    }

    consulta.preparada = resposta.valor
    consulta.resultado = null
    const cotacao = resposta.valor.cotacao
    if (!cotacao) return
    consulta.preco = formatarValor(escolherExibicao(cotacao, cotacao.valor)[0])
    // Outro item pode ter chegado enquanto este preparava, e aí a página já é dele.
    if (escolherPagina && atual.value === consulta) pagina.value = 'bulk'
}

function abrirDoHistorico(consulta: ConsultaAtual): void {
    atual.value = consulta
    falha.value = null
    pagina.value = consulta.preparada?.cotacao ? 'bulk' : 'consulta'
}

async function aoAlterarLiga(): Promise<void> {
    revisaoConfiguracoes.value++
    await carregarMercado(jogoAtual.value)
    // Os anúncios eram da liga antiga, então o item aberto prepara de novo e a busca recomeça do zero.
    if (atual.value) preparar(atual.value, false)
}

// Salvar nas configurações pode ter mudado atalho ou liga. Só a liga do item aberto pede um preparo novo.
async function aoSalvarConfiguracoes(): Promise<void> {
    const configuracoes = await window.overlay.obterConfiguracoes()
    atalho.value = descreverAtalho(configuracoes.atalho)
    const ligaEscolhida = configuracoes.ligas[jogoAtual.value]
    const ligaAberta = atual.value?.preparada?.liga
    if (ligaAberta && ligaEscolhida && ligaEscolhida !== ligaAberta) await aoAlterarLiga()
    else revisaoConfiguracoes.value++
}

watch(jogoAtual, (jogo) => carregarMercado(jogo), { immediate: true })

function fecharComEsc(evento: KeyboardEvent): void {
    // A página de configurações usa o Esc para cancelar a gravação do atalho e marca o evento.
    if (evento.key === 'Escape' && !evento.defaultPrevented) window.overlay.ocultar()
}

let pararLimite: (() => void) | undefined

onMounted(async () => {
    window.addEventListener('keydown', fecharComEsc)
    pararLimite = acompanharLimite()
    atalho.value = descreverAtalho((await window.overlay.obterConfiguracoes()).atalho)
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', fecharComEsc)
    pararLimite?.()
})
</script>

<template>
    <div class="app">
        <MenuLateral
            :pagina="pagina"
            :jogo="jogoAtual"
            :quantidade-historico="historico.length"
            :revisao="revisaoConfiguracoes"
            @navegar="pagina = $event"
            @liga-alterada="aoAlterarLiga"
        />

        <main class="principal">
            <BarraTitulo :titulo="TITULOS[pagina]" :dica="dica" />

            <!-- A consulta fica viva escondida, assim uma busca em andamento não se perde ao trocar de página. -->
            <template v-if="pagina === 'consulta'">
                <div v-if="falha" class="pagina">
                    <p class="mensagem mensagem-erro">{{ falha }}</p>
                </div>
                <div v-else-if="!atual" class="pagina inicio">
                    <Logo :tamanho="72" />
                    <h2 class="inicio-titulo">Nenhum item consultado ainda</h2>
                    <p class="inicio-texto">
                        Passe o mouse sobre um item no jogo e aperte <span class="tecla">{{ atalho }}</span>. O app abre do lado
                        esquerdo e troca de item a cada nova consulta, sem precisar fechar.
                    </p>
                </div>
            </template>
            <PaginaConsulta
                v-if="atual"
                v-show="pagina === 'consulta' && !falha"
                :key="atual.numero"
                :consulta="atual"
                @abrir-bulk="pagina = 'bulk'"
            />

            <PaginaBulk v-if="pagina === 'bulk'" :jogo="jogoAtual" :consulta="atual" @ver-anuncios="pagina = 'consulta'" />
            <PaginaMoedas v-else-if="pagina === 'moedas'" :jogo-inicial="jogoAtual" />
            <PaginaHistorico v-else-if="pagina === 'historico'" :entradas="historico" @abrir="abrirDoHistorico" />
            <PaginaConfiguracoes v-else-if="pagina === 'configuracoes'" @salvo="aoSalvarConfiguracoes" />
        </main>
    </div>
</template>

<style scoped>
.inicio {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    text-align: center;
}

.inicio-titulo {
    margin: 6px 0 0;
    font-family: var(--fonte-titulo);
    font-size: 1.375rem;
    font-weight: 800;
    letter-spacing: -0.03em;
}

.inicio-texto {
    max-width: 420px;
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--texto-suave);
}
</style>
