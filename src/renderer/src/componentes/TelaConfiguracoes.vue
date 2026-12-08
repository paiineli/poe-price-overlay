<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { CONFIGURACOES_PADRAO, type Atalho, type Configuracoes, type LigasDoJogo } from '@compartilhado/configuracoes'
import type { EstadoAtualizacao, Sobre } from '@compartilhado/ipc'
import { NOME_JOGO, type Jogo } from '@compartilhado/jogo'
import { paraIpc } from '../formatacao'
import Icone from './Icone.vue'

const JOGOS: Jogo[] = ['poe1', 'poe2']
const REPOSITORIO = 'https://github.com/paiineli/poe-price-overlay'

const TEXTO_ATUALIZACAO: Record<EstadoAtualizacao, string> = {
    desligada: 'atualização manual',
    procurando: 'procurando versão nova',
    atualizado: 'atualizado',
    baixando: 'baixando versão nova',
    pronta: 'versão nova pronta',
    erro: 'sem conexão com o GitHub'
}

const configuracoes = reactive<Configuracoes>(structuredClone(CONFIGURACOES_PADRAO))
const ligas = reactive<Partial<Record<Jogo, LigasDoJogo>>>({})
const errosLiga = reactive<Partial<Record<Jogo, string>>>({})
const sobre = ref<Sobre | null>(null)
const carregando = ref(true)
const gravandoAtalho = ref(false)
const avisoAtalho = ref('')
const salvando = ref(false)
const salvo = ref(false)

const teclasAtalho = computed(() => {
    const { atalho } = configuracoes
    return [atalho.ctrl && 'Ctrl', atalho.shift && 'Shift', atalho.alt && 'Alt', atalho.tecla].filter((tecla): tecla is string => Boolean(tecla))
})

onMounted(async () => {
    Object.assign(configuracoes, await window.overlay.obterConfiguracoes())
    sobre.value = await window.overlay.obterSobre()
    carregando.value = false

    // As ligas vêm da API do trade, e uma falha num jogo não pode travar a tela do outro.
    await Promise.all(
        JOGOS.map(async (jogo) => {
            const resposta = await window.overlay.listarLigas(jogo)
            if (resposta.sucesso) ligas[jogo] = resposta.valor
            else errosLiga[jogo] = resposta.mensagem
        })
    )
})

function alterarLiga(jogo: Jogo, liga: string): void {
    // Vazio quer dizer "acompanhar a liga atual", e por isso a chave sai do arquivo em vez de guardar o nome.
    if (liga) configuracoes.ligas[jogo] = liga
    else delete configuracoes.ligas[jogo]
}

function gravarAtalho(evento: KeyboardEvent): void {
    if (!gravandoAtalho.value) return
    evento.preventDefault()

    if (evento.key === 'Escape') {
        gravandoAtalho.value = false
        return
    }

    const tecla = nomeDaTecla(evento.code)
    // Só modificador apertado ainda não é a combinação, espera a tecla principal.
    if (!tecla) return

    const atalho: Atalho = { tecla, ctrl: evento.ctrlKey, shift: evento.shiftKey, alt: evento.altKey }
    const motivo = motivoRecusa(atalho)
    avisoAtalho.value = motivo
    if (!motivo) configuracoes.atalho = atalho
    gravandoAtalho.value = false
}

// Converte o código físico da tecla para o nome que o uiohook usa, e devolve vazio para o que não é aceito.
function nomeDaTecla(codigo: string): string {
    if (/^Key[A-Z]$/.test(codigo)) return codigo.slice(3)
    if (/^Digit\d$/.test(codigo)) return codigo.slice(5)
    if (/^F([1-9]|1[0-2])$/.test(codigo)) return codigo
    return ''
}

function motivoRecusa(atalho: Atalho): string {
    // O app manda Ctrl+Alt+C para copiar o item, e um atalho com C e Ctrl dispararia a si mesmo.
    if (atalho.tecla === 'C' && atalho.ctrl) return 'Ctrl + C é usado para copiar o item, escolha outra combinação.'
    // Letra ou número sem Ctrl ou Alt dispararia a consulta a cada vez que a pessoa digitasse no chat.
    if (!atalho.tecla.startsWith('F') && !atalho.ctrl && !atalho.alt) return 'Letras e números precisam de Ctrl ou Alt junto.'
    return ''
}

async function salvar(): Promise<void> {
    salvando.value = true
    await window.overlay.salvarConfiguracoes(paraIpc(configuracoes))
    salvando.value = false
    salvo.value = true
    setTimeout(() => (salvo.value = false), 2000)
}

function abrirRepositorio(): void {
    window.overlay.abrirLink(REPOSITORIO)
}

function instalarAtualizacao(): void {
    window.overlay.instalarAtualizacao()
}

function fechar(): void {
    window.overlay.fecharConfiguracoes()
}
</script>

<template>
    <main class="janela" @keydown="gravarAtalho">
        <header class="janela-topo">
            <span class="marca">poe price<span class="marca-ponto">.</span></span>
            <span class="selo">configurações</span>
            <div class="acoes-topo">
                <button type="button" class="botao-icone" title="Fechar" @click="fechar">
                    <Icone nome="fechar" />
                </button>
            </div>
        </header>

        <section v-if="!carregando" class="janela-corpo">
            <fieldset class="cartao secao">
                <legend class="titulo-cartao">
                    <span class="icone-quadro"><Icone nome="liga" /></span>
                    liga
                </legend>
                <label v-for="jogo in JOGOS" :key="jogo" class="opcao">
                    <span class="opcao-rotulo">{{ NOME_JOGO[jogo] }}</span>
                    <select
                        class="campo"
                        :value="configuracoes.ligas[jogo] ?? ''"
                        :disabled="!ligas[jogo]"
                        @change="alterarLiga(jogo, ($event.target as HTMLSelectElement).value)"
                    >
                        <option value="">automática{{ ligas[jogo] ? ` (${ligas[jogo]!.automatica})` : '' }}</option>
                        <option v-for="liga in ligas[jogo]?.disponiveis ?? []" :key="liga" :value="liga">{{ liga }}</option>
                    </select>
                    <span v-if="errosLiga[jogo]" class="opcao-ajuda opcao-erro">{{ errosLiga[jogo] }}</span>
                </label>
            </fieldset>

            <fieldset class="cartao secao">
                <legend class="titulo-cartao">
                    <span class="icone-quadro"><Icone nome="teclado" /></span>
                    atalho
                </legend>
                <button
                    type="button"
                    class="campo linha"
                    :class="{ 'linha-gravando': gravandoAtalho }"
                    @click="gravandoAtalho = true"
                    @blur="gravandoAtalho = false"
                >
                    <span>consultar preço</span>
                    <span v-if="gravandoAtalho" class="linha-valor">aperte a combinação...</span>
                    <span v-else class="teclas">
                        <span v-for="tecla in teclasAtalho" :key="tecla" class="tecla">{{ tecla }}</span>
                    </span>
                </button>
                <span v-if="avisoAtalho" class="opcao-ajuda opcao-erro">{{ avisoAtalho }}</span>
                <span v-else class="opcao-ajuda">Clique e aperte a nova combinação. Esc cancela.</span>
            </fieldset>

            <fieldset class="cartao secao">
                <legend class="titulo-cartao">
                    <span class="icone-quadro"><Icone nome="filtro" /></span>
                    preferências
                </legend>
                <label class="campo linha">
                    <span>mínimo dos mods</span>
                    <span class="porcentagem">
                        <input v-model.number="configuracoes.porcentagemMinimo" type="range" min="50" max="100" step="5" class="faixa" />
                        <span class="selo selo-destaque">{{ configuracoes.porcentagemMinimo }}%</span>
                    </span>
                </label>
                <span class="opcao-ajuda">Um mod de 100 com 90% busca itens a partir de 90.</span>
                <label class="campo linha">
                    <span>iniciar com o Windows</span>
                    <input v-model="configuracoes.iniciarComWindows" type="checkbox" class="interruptor" />
                </label>
            </fieldset>

            <div v-if="sobre" class="cartao sobre">
                <button type="button" class="icone-quadro sobre-icone" title="Abrir no GitHub" @click="abrirRepositorio">
                    <Icone nome="github" :tamanho="18" />
                </button>
                <div class="sobre-texto">
                    <strong>poe price overlay</strong>
                    <span class="opcao-ajuda">v{{ sobre.versao }} · feito por paiineli</span>
                </div>
                <button v-if="sobre.atualizacao === 'pronta'" type="button" class="botao botao-primario sobre-botao" @click="instalarAtualizacao">
                    <Icone nome="atualizar" :tamanho="13" />
                    atualizar
                </button>
                <span
                    v-else
                    class="selo selo-ponto"
                    :class="{ 'selo-ok': sobre.atualizacao === 'atualizado', 'selo-erro': sobre.atualizacao === 'erro' }"
                >
                    {{ TEXTO_ATUALIZACAO[sobre.atualizacao] }}
                </span>
            </div>
        </section>

        <footer class="rodape">
            <span v-if="salvo" class="rodape-salvo">salvo</span>
            <button type="button" class="botao botao-primario" :disabled="carregando || salvando" @click="salvar">salvar</button>
        </footer>
    </main>
</template>

<style scoped>
.secao {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    min-width: 0;
}

/* legend dentro de fieldset ignora padding, o espaço do título vem da margem. */
.secao legend {
    float: left;
    width: 100%;
    margin-bottom: 4px;
}

.opcao {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.opcao + .opcao {
    margin-top: 6px;
}

.opcao-rotulo {
    font-size: 0.71875rem;
    color: var(--texto-suave);
}

.opcao-ajuda {
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

.opcao-erro {
    color: var(--erro);
}

.linha {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    text-align: left;
    cursor: pointer;
}

.linha-gravando {
    border-color: var(--destaque);
    box-shadow: var(--foco);
}

.linha-valor {
    color: var(--destaque-texto);
}

.teclas {
    display: inline-flex;
    gap: 4px;
}

.porcentagem {
    display: inline-flex;
    align-items: center;
    gap: 10px;
}

.faixa {
    width: 120px;
    accent-color: var(--destaque);
}

/* Interruptor feito do checkbox nativo, sem marcação extra. */
.interruptor {
    flex: none;
    position: relative;
    appearance: none;
    width: 34px;
    height: 20px;
    margin: 0;
    border-radius: 999px;
    background: var(--superficie-2);
    cursor: pointer;
    transition: background var(--transicao);
}

.interruptor::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--texto-suave);
    transition: transform var(--transicao), background var(--transicao);
}

.interruptor:checked {
    background: var(--destaque);
}

.interruptor:checked::after {
    background: var(--sobre-destaque);
    transform: translateX(14px);
}

.sobre {
    display: flex;
    align-items: center;
    gap: 12px;
}

.sobre-icone {
    flex: none;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
}

.sobre-texto {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    font-size: 0.8125rem;
}

.sobre-botao {
    min-height: 32px;
    padding: 0 12px;
}

.rodape {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-top: 1px solid var(--borda);
}

.rodape .botao {
    flex: 1;
}

.rodape-salvo {
    font-size: 0.75rem;
    color: var(--ok);
}
</style>
