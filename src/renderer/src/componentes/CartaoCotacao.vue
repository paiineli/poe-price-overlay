<script setup lang="ts">
import { computed } from 'vue'
import { escolherExibicao, type CotacaoNinja } from '@compartilhado/ninja'
import { formatarQuantia, formatarValor } from '../formatacao'

const props = defineProps<{ cotacao: CotacaoNinja }>()

const unidade = computed(() => escolherExibicao(props.cotacao, props.cotacao.valor))
const pilha = computed(() => escolherExibicao(props.cotacao, props.cotacao.valor * props.cotacao.quantidade))
</script>

<template>
    <div class="cotacao cartao surgir">
        <span class="rotulo">poe.ninja</span>
        <p class="cotacao-valor numero">{{ formatarValor(unidade[0]) }}</p>
        <p class="cotacao-conversao">≈ {{ formatarValor(unidade[1]) }} cada</p>

        <p v-if="cotacao.quantidade > 1" class="cotacao-pilha">
            {{ formatarQuantia(cotacao.quantidade) }} na pilha: <strong>{{ formatarValor(pilha[0]) }}</strong>
        </p>
    </div>
</template>

<style scoped>
.cotacao-valor {
    margin: 6px 0 0;
    font-size: 1.75rem;
    line-height: 1.1;
    color: var(--destaque-texto);
}

.cotacao-conversao {
    margin: 2px 0 0;
    font-size: 0.8125rem;
    color: var(--texto-suave);
}

.cotacao-pilha {
    margin: 10px 0 0;
    padding-top: 10px;
    border-top: 1px solid var(--borda);
    font-size: 0.8125rem;
    color: var(--texto-suave);
}

.cotacao-pilha strong {
    color: var(--texto);
}
</style>
