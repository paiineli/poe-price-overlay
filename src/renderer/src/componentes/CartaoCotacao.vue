<script setup lang="ts">
import { computed } from 'vue'
import { escolherExibicao, type CotacaoNinja } from '@compartilhado/ninja'
import { formatarQuantia, formatarValor } from '../formatacao'

const props = defineProps<{ cotacao: CotacaoNinja }>()

const unidade = computed(() => escolherExibicao(props.cotacao, props.cotacao.valor))
const pilha = computed(() => escolherExibicao(props.cotacao, props.cotacao.valor * props.cotacao.quantidade))
</script>

<template>
    <div class="cotacao">
        <span class="cotacao-fonte">poe.ninja</span>
        <p class="cotacao-valor">{{ formatarValor(unidade[0]) }}</p>
        <p class="cotacao-conversao">≈ {{ formatarValor(unidade[1]) }} cada</p>

        <p v-if="cotacao.quantidade > 1" class="cotacao-pilha">
            {{ formatarQuantia(cotacao.quantidade) }} na pilha: <strong>{{ formatarValor(pilha[0]) }}</strong>
        </p>
    </div>
</template>

<style scoped>
.cotacao {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 14px 16px;
    border: 1px solid var(--borda);
    border-radius: var(--raio-pequeno);
    background: var(--superficie);
}

.cotacao-fonte {
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

.cotacao-valor {
    margin: 0;
    font-family: var(--fonte-titulo);
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--destaque-texto);
}

.cotacao-conversao,
.cotacao-pilha {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--texto-suave);
}

.cotacao-pilha {
    margin-top: 8px;
}

.cotacao-pilha strong {
    color: var(--texto);
}
</style>
