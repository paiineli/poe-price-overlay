<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Icone from './Icone.vue'

const REPOSITORIO = 'https://github.com/paiineli/poe-price-overlay'

const versao = ref('')

onMounted(async () => {
    versao.value = (await window.overlay.obterSobre()).versao
})

function abrirRepositorio(): void {
    window.overlay.abrirLink(REPOSITORIO)
}
</script>

<template>
    <span class="creditos">
        feito por <strong>paiineli</strong>
        <button type="button" class="creditos-github" title="Abrir no GitHub" @click="abrirRepositorio">
            <Icone nome="github" :tamanho="13" />
        </button>
        <span v-if="versao">v{{ versao }}</span>
    </span>
</template>

<style scoped>
.creditos {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

.creditos strong {
    color: var(--texto);
    font-weight: 600;
}

.creditos-github {
    display: grid;
    place-items: center;
    padding: 2px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--texto-suave);
    transition: color var(--transicao);
}

.creditos-github:hover {
    color: var(--destaque-texto);
}
</style>
