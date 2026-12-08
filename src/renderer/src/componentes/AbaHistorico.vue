<script setup lang="ts">
import { NOME_JOGO } from '@compartilhado/jogo'
import type { EntradaHistorico } from '../historico'

defineProps<{ entradas: EntradaHistorico[] }>()
const emit = defineEmits<{ abrir: [entrada: EntradaHistorico] }>()

function horario(data: number): string {
    return new Date(data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
    <ul v-if="entradas.length" class="historico cartao">
        <li v-for="entrada in entradas" :key="entrada.id">
            <button type="button" class="entrada" @click="emit('abrir', entrada)">
                <span class="entrada-nome">{{ entrada.payload.item?.nome ?? entrada.payload.item?.base ?? 'item não lido' }}</span>
                <span class="entrada-preco">{{ entrada.preco ?? '...' }}</span>
                <span class="entrada-detalhe">{{ NOME_JOGO[entrada.payload.jogo] }} · {{ horario(entrada.copiadoEm) }}</span>
            </button>
        </li>
    </ul>
    <p v-else class="vazio">Os itens consultados aparecem aqui, do mais recente para o mais antigo.</p>
</template>

<style scoped>
.historico {
    margin: 0;
    padding: 2px 6px;
    list-style: none;
}

.historico li + li {
    border-top: 1px solid var(--borda);
}

.entrada {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 2px 10px;
    width: 100%;
    padding: 9px 8px;
    border: 0;
    border-radius: var(--raio-pequeno);
    background: transparent;
    text-align: left;
    transition: background var(--transicao);
}

.entrada:hover {
    background: var(--superficie-2);
}

.entrada-nome {
    overflow: hidden;
    font-size: 0.8125rem;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.entrada-preco {
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--destaque-texto);
}

.entrada-detalhe {
    grid-column: 1 / -1;
    font-size: 0.6875rem;
    color: var(--texto-suave);
}
</style>
