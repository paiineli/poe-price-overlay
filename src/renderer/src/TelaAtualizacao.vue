<script setup lang="ts">
import { ref } from 'vue'
import type { ProgressoAtualizacao } from '@compartilhado/ipc'
import Logo from './componentes/Logo.vue'

const progresso = ref<ProgressoAtualizacao | null>(null)
window.overlay.aoProgressoAtualizacao((novo) => (progresso.value = novo))
</script>

<template>
    <main class="tela">
        <Logo :tamanho="76" class="tela-logo" />
        <span class="marca">poe price<span class="marca-ponto">.</span></span>

        <div class="tela-progresso">
            <p class="tela-texto">
                <template v-if="progresso?.etapa === 'instalando'">instalando, o app já volta</template>
                <template v-else-if="progresso">baixando a versão {{ progresso.versao }}</template>
                <template v-else>procurando atualização</template>
            </p>
            <div class="tela-barra" role="progressbar" :aria-valuenow="progresso?.porcentagem ?? 0" aria-valuemin="0" aria-valuemax="100">
                <span class="tela-cheio" :style="{ '--porcentagem': `${progresso?.porcentagem ?? 0}%` }"></span>
            </div>
            <span class="tela-porcentagem">{{ progresso?.porcentagem ?? 0 }}%</span>
        </div>
    </main>
</template>

<style scoped>
.tela {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    height: 100%;
    padding: 28px;
    border: 1px solid var(--borda);
    /* A janela não tem moldura, arrastar pelo fundo é o único jeito de tirar ela do caminho. */
    -webkit-app-region: drag;
}

.tela-logo {
    animation: pulsar 1.6s ease-in-out infinite;
}

.marca {
    font-size: 1.375rem;
}

.tela-progresso {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    width: 100%;
    margin-top: 10px;
}

.tela-texto {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--texto-suave);
}

.tela-barra {
    width: 100%;
    height: 6px;
    border-radius: 999px;
    background: var(--superficie-2);
    overflow: hidden;
}

.tela-cheio {
    display: block;
    width: var(--porcentagem);
    height: 100%;
    border-radius: inherit;
    background: var(--destaque);
    transition: width 300ms ease;
}

.tela-porcentagem {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--destaque-texto);
    font-variant-numeric: tabular-nums;
}

@keyframes pulsar {
    50% {
        transform: scale(0.94);
    }
}

@media (prefers-reduced-motion: reduce) {
    .tela-logo {
        animation: none;
    }
}
</style>
