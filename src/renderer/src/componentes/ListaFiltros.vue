<script setup lang="ts">
import type { FiltroModificador } from '@compartilhado/trade'

defineProps<{ filtros: FiltroModificador[] }>()
</script>

<template>
    <ul class="filtros">
        <li v-for="(filtro, indice) in filtros" :key="indice" class="filtro" :class="{ 'filtro-inativo': !filtro.ativo }">
            <label class="filtro-rotulo">
                <input v-model="filtro.ativo" type="checkbox" class="filtro-marcador" />
                <span class="filtro-texto">{{ filtro.texto }}</span>
            </label>
            <input
                v-if="filtro.minimo !== null"
                v-model.number="filtro.minimo"
                type="number"
                class="filtro-minimo"
                :disabled="!filtro.ativo"
                aria-label="Valor mínimo"
            />
        </li>
    </ul>
</template>

<style scoped>
.filtros {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.filtro {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
}

.filtro-inativo .filtro-texto {
    color: var(--texto-suave);
}

.filtro-rotulo {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    cursor: pointer;
}

.filtro-marcador {
    flex: none;
    accent-color: var(--destaque);
}

.filtro-texto {
    font-size: 0.8125rem;
}

.filtro-minimo {
    flex: none;
    width: 56px;
    padding: 3px 6px;
    border: 1px solid var(--borda);
    border-radius: var(--raio-pequeno);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: 0.75rem;
    text-align: right;
}

.filtro-minimo:disabled {
    opacity: 0.5;
}
</style>
