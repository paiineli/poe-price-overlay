<script setup lang="ts">
import type { FiltroModificador } from '@compartilhado/trade'
import SeloTier from './SeloTier.vue'

defineProps<{ filtros: FiltroModificador[] }>()

// Origens que mudam como o comprador enxerga o mod ganham etiqueta. O resto se explica pelo próprio texto.
const ROTULO_ORIGEM: Record<string, string> = {
    implicito: 'implícito',
    encantamento: 'encantamento',
    craftado: 'craftado',
    fraturado: 'fraturado',
    runa: 'runa',
    profanado: 'profanado',
    flagelo: 'flagelo'
}
</script>

<template>
    <ul class="filtros cartao">
        <li v-for="(filtro, indice) in filtros" :key="indice" class="filtro" :class="{ 'filtro-inativo': !filtro.ativo }">
            <label class="filtro-rotulo">
                <input v-model="filtro.ativo" type="checkbox" class="marcador" />
                <SeloTier :tier="filtro.tier" :afixo="filtro.afixo" />
                <span class="filtro-texto">
                    {{ filtro.texto }}
                    <span v-if="ROTULO_ORIGEM[filtro.origem]" class="filtro-origem">{{ ROTULO_ORIGEM[filtro.origem] }}</span>
                </span>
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
    margin: 0;
    padding: 4px 14px;
    list-style: none;
}

.filtro {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    border-top: 1px solid var(--borda);
}

.filtro:first-child {
    border-top: 0;
}

.filtro-rotulo {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    cursor: pointer;
}

.filtro-texto {
    font-size: 0.78125rem;
    line-height: 1.35;
    color: var(--raridade-magico);
    white-space: pre-line;
    transition: color var(--transicao);
}

.filtro-inativo .filtro-texto {
    color: var(--texto-suave);
}

.filtro-origem {
    margin-left: 4px;
    font-size: 0.65625rem;
    color: var(--texto-suave);
}

/* Checkbox desenhado à mão, o nativo do Windows destoa do resto. */
.marcador {
    flex: none;
    appearance: none;
    width: 16px;
    height: 16px;
    margin: 0;
    border: 1.5px solid var(--borda-forte);
    border-radius: 5px;
    cursor: pointer;
    transition: background var(--transicao), border-color var(--transicao);
}

.marcador:checked {
    border-color: var(--destaque);
    background: var(--destaque);
    box-shadow: inset 0 0 0 3px var(--superficie);
}

.filtro-minimo {
    flex: none;
    width: 52px;
    padding: 4px 6px;
    border: 1px solid var(--borda-forte);
    border-radius: 8px;
    background: var(--fundo);
    color: var(--texto);
    font: inherit;
    font-size: 0.78125rem;
    font-variant-numeric: tabular-nums;
    text-align: center;
}

.filtro-minimo:disabled {
    opacity: 0.4;
}

.filtro-minimo::-webkit-inner-spin-button {
    display: none;
}
</style>
