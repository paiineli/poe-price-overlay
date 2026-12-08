<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CONFIGURACOES_PADRAO, descreverAtalho } from '@compartilhado/configuracoes'
import type { Aba, ItemCopiadoPayload } from '@compartilhado/ipc'
import { NOME_JOGO, type Jogo } from '@compartilhado/jogo'
import AbaHistorico from './componentes/AbaHistorico.vue'
import AbaItem from './componentes/AbaItem.vue'
import AbaMoedas from './componentes/AbaMoedas.vue'
import Creditos from './componentes/Creditos.vue'
import Icone from './componentes/Icone.vue'
import { formatarQuantia, siglaMoeda } from './formatacao'
import { LIMITE_HISTORICO, type EntradaHistorico } from './historico'

const ABAS: { valor: Aba; rotulo: string }[] = [
    { valor: 'item', rotulo: 'item' },
    { valor: 'moedas', rotulo: 'moedas' },
    { valor: 'historico', rotulo: 'histórico' }
]

const aba = ref<Aba>('item')
const copiado = ref<ItemCopiadoPayload | null>(null)
const falha = ref<string | null>(null)
// Muda a cada item aberto e recria a aba do item, o que descarta a busca do item anterior.
const numeroCopia = ref(0)
const fixado = ref(false)
const atalho = ref(descreverAtalho(CONFIGURACOES_PADRAO.atalho))
const cambio = ref('')

const historico = ref<EntradaHistorico[]>([])
let entradaAtual: EntradaHistorico | null = null
let proximoId = 1

// Sem item copiado ainda, a cotação mostrada é a do PoE 1, que é o jogo testado primeiro.
const jogoAtual = computed<Jogo>(() => copiado.value?.jogo ?? 'poe1')

window.overlay.aoCopiarItem((payload) => {
    const entrada: EntradaHistorico = { id: proximoId++, payload, copiadoEm: Date.now(), preco: null }
    historico.value = [entrada, ...historico.value].slice(0, LIMITE_HISTORICO)
    abrirEntrada(historico.value[0])
})

window.overlay.aoFalharItem(({ motivo }) => {
    copiado.value = null
    falha.value = motivo
    aba.value = 'item'
})

window.overlay.aoMostrarAba((novaAba) => (aba.value = novaAba))

function abrirEntrada(entrada: EntradaHistorico): void {
    entradaAtual = entrada
    copiado.value = entrada.payload
    falha.value = null
    numeroCopia.value++
    aba.value = 'item'
}

function registrarPreco(texto: string): void {
    if (entradaAtual) entradaAtual.preco = texto
}

watch(jogoAtual, carregarCambio, { immediate: true })

async function carregarCambio(jogo: Jogo): Promise<void> {
    const resposta = await window.overlay.obterMercado(jogo)
    if (!resposta.sucesso || jogo !== jogoAtual.value) return
    const { de, para, quantia } = resposta.valor.cambio
    cambio.value = `1 ${siglaMoeda(de)} = ${formatarQuantia(quantia)} ${siglaMoeda(para)}`
}

function alternarFixado(): void {
    fixado.value = !fixado.value
    window.overlay.fixar(fixado.value)
}

function abrirConfiguracoes(): void {
    window.overlay.abrirConfiguracoes()
}

function fechar(): void {
    window.overlay.ocultar()
}

function fecharComEsc(evento: KeyboardEvent): void {
    if (evento.key === 'Escape') fechar()
}

onMounted(async () => {
    window.addEventListener('keydown', fecharComEsc)
    atalho.value = descreverAtalho((await window.overlay.obterConfiguracoes()).atalho)
})
onBeforeUnmount(() => window.removeEventListener('keydown', fecharComEsc))
</script>

<template>
    <main class="janela">
        <header class="janela-topo">
            <span class="marca">poe price<span class="marca-ponto">.</span></span>
            <span class="selo selo-destaque">{{ NOME_JOGO[jogoAtual] }}</span>
            <div class="acoes-topo">
                <button
                    type="button"
                    class="botao-icone"
                    :aria-pressed="fixado"
                    :title="fixado ? 'Soltar a janela' : 'Fixar a janela na tela'"
                    @click="alternarFixado"
                >
                    <Icone nome="fixar" />
                </button>
                <button type="button" class="botao-icone" title="Configurações" @click="abrirConfiguracoes">
                    <Icone nome="configuracoes" />
                </button>
                <button type="button" class="botao-icone" title="Fechar (Esc)" @click="fechar">
                    <Icone nome="fechar" />
                </button>
            </div>
        </header>

        <nav class="abas abas-principais">
            <button v-for="opcao in ABAS" :key="opcao.valor" type="button" class="aba" :aria-pressed="aba === opcao.valor" @click="aba = opcao.valor">
                {{ opcao.rotulo }}
            </button>
        </nav>

        <section class="janela-corpo">
            <template v-if="aba === 'item'">
                <p v-if="falha" class="mensagem mensagem-erro">{{ falha }}</p>

                <template v-else-if="copiado">
                    <AbaItem v-if="copiado.item" :key="numeroCopia" :jogo="copiado.jogo" :item="copiado.item" @preco="registrarPreco" />

                    <template v-else>
                        <p class="mensagem mensagem-erro">{{ copiado.erroLeitura }}</p>
                        <!-- Com o texto bruto à mão, dá para mandar o item que falhou e ele virar teste. -->
                        <details class="texto-bruto" open>
                            <summary>texto copiado</summary>
                            <pre class="texto-bruto-conteudo">{{ copiado.texto }}</pre>
                        </details>
                    </template>
                </template>

                <p v-else class="vazio">
                    Passe o mouse sobre um item no jogo e aperte <span class="tecla">{{ atalho }}</span>
                </p>
            </template>

            <AbaMoedas v-else-if="aba === 'moedas'" :jogo-inicial="jogoAtual" />
            <AbaHistorico v-else :entradas="historico" @abrir="abrirEntrada" />
        </section>

        <footer class="rodape">
            <span v-if="cambio" class="selo selo-ok selo-ponto" title="Câmbio do dia no poe.ninja">{{ cambio }}</span>
            <Creditos class="rodape-creditos" />
        </footer>
    </main>
</template>

<style scoped>
.abas-principais {
    margin: 12px 14px 0;
}

.rodape {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-top: 1px solid var(--borda);
}

.rodape-creditos {
    margin-left: auto;
}

.texto-bruto summary {
    font-size: 0.75rem;
    color: var(--texto-suave);
    cursor: pointer;
}

.texto-bruto-conteudo {
    margin: 8px 0 0;
    padding: 12px;
    border-radius: var(--raio-pequeno);
    background: var(--superficie);
    font-family: var(--fonte-codigo);
    font-size: 0.75rem;
    white-space: pre-wrap;
    user-select: text;
}
</style>
