<script setup lang="ts">
import type { Afixo } from '@compartilhado/item'

defineProps<{ tier?: number; afixo?: Afixo }>()
</script>

<template>
    <!-- Prefixo em ouro e sufixo em azul, a mesma divisão que o jogo faz no texto avançado. -->
    <span
        v-if="tier !== undefined"
        class="tier"
        :class="{ 'tier-sufixo': afixo === 'sufixo' }"
        :title="afixo === 'sufixo' ? 'sufixo' : afixo === 'prefixo' ? 'prefixo' : undefined"
    >
        T{{ tier }}
    </span>
</template>

<style scoped>
.tier {
    flex: none;
    padding: 2px 6px;
    border-radius: 6px;
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    font-size: 0.625rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
}

.tier-sufixo {
    background: var(--andamento-suave);
    color: var(--andamento);
}
</style>
