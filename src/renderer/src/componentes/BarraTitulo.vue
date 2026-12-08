<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { estado } from '../estado'
import Icone from './Icone.vue'

defineProps<{ titulo: string; dica?: string }>()

// Relógio próprio para a contagem andar entre uma leitura do limite e outra.
const agora = ref(Date.now())
const relogio = setInterval(() => (agora.value = Date.now()), 500)
onBeforeUnmount(() => clearInterval(relogio))

const segundosBloqueado = computed(() => {
    const liberaEm = estado.limite?.liberaEm
    return liberaEm && liberaEm > agora.value ? Math.ceil((liberaEm - agora.value) / 1000) : 0
})

function minimizar(): void {
    window.overlay.minimizar()
}

function fechar(): void {
    window.overlay.ocultar()
}
</script>

<template>
    <header class="barra">
        <h1 class="barra-titulo">{{ titulo }}</h1>
        <span v-if="dica" class="selo">{{ dica }}</span>

        <div class="barra-acoes">
            <span v-if="segundosBloqueado" class="selo selo-erro selo-ponto">trade liberado em {{ segundosBloqueado }}s</span>
            <span v-else class="selo selo-ok selo-ponto">trade disponível</span>
            <button type="button" class="botao-icone" title="Minimizar" @click="minimizar">
                <Icone nome="minimizar" />
            </button>
            <button type="button" class="botao-icone" title="Fechar (Esc). O app continua na bandeja." @click="fechar">
                <Icone nome="fechar" />
            </button>
        </div>
    </header>
</template>

<style scoped>
.barra {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 22px;
    border-bottom: 1px solid var(--borda);
    /* A barra arrasta a janela, e os botões saem dessa regra. */
    -webkit-app-region: drag;
}

.barra button {
    -webkit-app-region: no-drag;
}

.barra-titulo {
    margin: 0;
    font-family: var(--fonte-titulo);
    font-size: 1.0625rem;
    font-weight: 800;
    letter-spacing: -0.02em;
}

.barra-acoes {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
}
</style>
