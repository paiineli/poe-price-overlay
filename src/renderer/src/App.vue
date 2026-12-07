<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { ItemCopiadoPayload } from '@compartilhado/ipc'
import { NOME_JOGO } from '@compartilhado/jogo'
import CartaoItem from './componentes/CartaoItem.vue'
import PainelPrecos from './componentes/PainelPrecos.vue'

const copiado = ref<ItemCopiadoPayload | null>(null)
const falha = ref<string | null>(null)
// Muda a cada item copiado e recria o painel de preços, o que descarta a busca do item anterior.
const numeroCopia = ref(0)
// Com filtros na tela os mods já aparecem neles, e o cartão do item não repete a lista.
const temFiltros = ref(false)

window.overlay.aoCopiarItem((payload) => {
    copiado.value = payload
    falha.value = null
    temFiltros.value = false
    numeroCopia.value++
})

window.overlay.aoFalharItem(({ motivo }) => {
    copiado.value = null
    falha.value = motivo
})

function fechar(): void {
    window.overlay.ocultar()
}

function fecharComEsc(evento: KeyboardEvent): void {
    if (evento.key === 'Escape') fechar()
}

onMounted(() => window.addEventListener('keydown', fecharComEsc))
onBeforeUnmount(() => window.removeEventListener('keydown', fecharComEsc))
</script>

<template>
    <main class="painel">
        <header class="painel-topo">
            <span class="marca">poe price<span class="marca-ponto">.</span></span>
            <span v-if="copiado" class="jogo">{{ NOME_JOGO[copiado.jogo] }}</span>
            <button type="button" class="botao-fechar" aria-label="Fechar" @click="fechar">esc</button>
        </header>

        <section class="painel-corpo">
            <p v-if="falha" class="mensagem mensagem-erro">{{ falha }}</p>

            <template v-else-if="copiado">
                <template v-if="copiado.item">
                    <CartaoItem :item="copiado.item" :mostrar-modificadores="!temFiltros" />
                    <PainelPrecos
                        :key="numeroCopia"
                        :jogo="copiado.jogo"
                        :item="copiado.item"
                        @filtros-prontos="(quantidade) => (temFiltros = quantidade > 0)"
                    />
                </template>
                <p v-else class="mensagem mensagem-erro">{{ copiado.erroLeitura }}</p>

                <details class="texto-bruto">
                    <summary>texto copiado</summary>
                    <pre class="texto-bruto-conteudo">{{ copiado.texto }}</pre>
                </details>
            </template>

            <p v-else class="mensagem">Passe o mouse sobre um item no jogo e aperte Ctrl+D.</p>
        </section>
    </main>
</template>

<style scoped>
.painel {
    display: flex;
    flex-direction: column;
    height: 100%;
    border: 1px solid var(--borda-forte);
    border-radius: var(--raio);
    background: var(--fundo);
    overflow: hidden;
}

.painel-topo {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--borda);
    /* O topo arrasta a janela, e o botão dentro dele sai dessa regra. */
    -webkit-app-region: drag;
}

.marca {
    font-family: var(--fonte-titulo);
    font-size: 1rem;
    font-weight: 800;
    letter-spacing: -0.01em;
}

.marca-ponto {
    color: var(--destaque);
}

.jogo {
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    font-size: 0.6875rem;
    font-weight: 600;
}

.botao-fechar {
    -webkit-app-region: no-drag;
    margin-left: auto;
    padding: 4px 10px;
    border: 1px solid var(--borda);
    border-radius: var(--raio-pequeno);
    background: var(--superficie-2);
    color: var(--texto-suave);
    font-size: 0.75rem;
    transition: color var(--transicao), border-color var(--transicao);
}

.botao-fechar:hover {
    color: var(--texto);
    border-color: var(--borda-forte);
}

.painel-corpo {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 16px;
    overflow-y: auto;
}

.mensagem {
    margin: 0;
    color: var(--texto-suave);
}

.mensagem-erro {
    padding: 12px;
    border-radius: var(--raio-pequeno);
    background: var(--erro-suave);
    color: var(--erro);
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
