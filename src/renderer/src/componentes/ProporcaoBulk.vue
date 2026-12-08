<script setup lang="ts">
import { computed } from 'vue'
import { proporcao, type CotacaoNinja } from '@compartilhado/ninja'
import { formatarQuantia, siglaMoeda } from '../formatacao'

const props = defineProps<{ cotacao: CotacaoNinja }>()

const razao = computed(() => proporcao(props.cotacao))
</script>

<template>
    <span class="numero proporcao">
        {{ formatarQuantia(razao.quero) }}<span class="proporcao-separador">:</span>{{ formatarQuantia(razao.pago) }}
        <span class="proporcao-moeda">{{ siglaMoeda(razao.moeda) }}</span>
    </span>
</template>

<style scoped>
.proporcao {
    white-space: nowrap;
}

.proporcao-separador {
    margin: 0 0.3em;
    color: var(--destaque);
}

.proporcao-moeda {
    margin-left: 0.25em;
    font-size: 0.75em;
    color: var(--texto-suave);
}
</style>
