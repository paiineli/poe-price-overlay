<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { CONFIGURACOES_PADRAO, descreverAtalho, type Atalho, type Configuracoes, type LigasDoJogo } from '@compartilhado/configuracoes'
import { NOME_JOGO, type Jogo } from '@compartilhado/jogo'
import { paraIpc } from '../formatacao'

const JOGOS: Jogo[] = ['poe1', 'poe2']

const configuracoes = reactive<Configuracoes>(structuredClone(CONFIGURACOES_PADRAO))
const ligas = reactive<Partial<Record<Jogo, LigasDoJogo>>>({})
const errosLiga = reactive<Partial<Record<Jogo, string>>>({})
const carregando = ref(true)
const gravandoAtalho = ref(false)
const avisoAtalho = ref('')
const salvando = ref(false)
const salvo = ref(false)

const textoAtalho = computed(() => (gravandoAtalho.value ? 'aperte a combinação...' : descreverAtalho(configuracoes.atalho)))

onMounted(async () => {
    Object.assign(configuracoes, await window.overlay.obterConfiguracoes())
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
    // O app manda Ctrl+C para copiar o item, e o atalho igual a isso dispararia a si mesmo.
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

function fechar(): void {
    window.overlay.fecharConfiguracoes()
}
</script>

<template>
    <main class="painel" @keydown="gravarAtalho">
        <header class="painel-topo">
            <span class="marca">poe price<span class="marca-ponto">.</span></span>
            <span class="titulo">configurações</span>
            <button type="button" class="botao-fechar" aria-label="Fechar" @click="fechar">fechar</button>
        </header>

        <section v-if="!carregando" class="painel-corpo">
            <fieldset class="grupo">
                <legend class="grupo-titulo">liga</legend>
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

            <fieldset class="grupo">
                <legend class="grupo-titulo">atalho</legend>
                <div class="opcao">
                    <span class="opcao-rotulo">consultar preço</span>
                    <button
                        type="button"
                        class="campo campo-atalho"
                        :class="{ 'campo-atalho-gravando': gravandoAtalho }"
                        @click="gravandoAtalho = true"
                        @blur="gravandoAtalho = false"
                    >
                        {{ textoAtalho }}
                    </button>
                    <span v-if="avisoAtalho" class="opcao-ajuda opcao-erro">{{ avisoAtalho }}</span>
                    <span v-else class="opcao-ajuda">Clique e aperte a nova combinação. Esc cancela.</span>
                </div>
            </fieldset>

            <fieldset class="grupo">
                <legend class="grupo-titulo">busca no trade</legend>
                <label class="opcao">
                    <span class="opcao-rotulo">mínimo dos mods (%)</span>
                    <input v-model.number="configuracoes.porcentagemMinimo" class="campo" type="number" min="50" max="100" step="5" />
                    <span class="opcao-ajuda">Um mod de 100 com 90% busca itens a partir de 90.</span>
                </label>
            </fieldset>

            <fieldset class="grupo">
                <legend class="grupo-titulo">sistema</legend>
                <label class="opcao opcao-linha">
                    <input v-model="configuracoes.iniciarComWindows" type="checkbox" />
                    <span>iniciar com o Windows</span>
                </label>
            </fieldset>
        </section>

        <footer class="rodape">
            <span v-if="salvo" class="rodape-salvo">salvo</span>
            <button type="button" class="botao botao-destaque" :disabled="carregando || salvando" @click="salvar">salvar</button>
        </footer>
    </main>
</template>

<style scoped>
.titulo {
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.grupo {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 0;
    padding: 0;
    border: 0;
}

.grupo-titulo {
    margin-bottom: 4px;
    padding: 0;
    font-family: var(--fonte-titulo);
    font-size: 0.9375rem;
    font-weight: 700;
}

.opcao {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.opcao-linha {
    flex-direction: row;
    align-items: center;
    gap: 8px;
    font-size: 0.8125rem;
    cursor: pointer;
}

.opcao-linha input {
    accent-color: var(--destaque);
}

.opcao-rotulo {
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.opcao-ajuda {
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

.opcao-erro {
    color: var(--erro);
}

.campo-atalho {
    text-align: left;
    cursor: pointer;
}

.campo-atalho-gravando {
    border-color: var(--destaque);
    color: var(--destaque-texto);
}

.rodape {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-top: 1px solid var(--borda);
}

.rodape .botao {
    flex: 0 0 auto;
    margin-left: auto;
    min-width: 120px;
}

.rodape-salvo {
    font-size: 0.75rem;
    color: var(--ok);
}
</style>
