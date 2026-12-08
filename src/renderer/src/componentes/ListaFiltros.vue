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

// Campo vazio vira nulo, que no trade quer dizer "sem limite".
function lerNumero(evento: Event): number | null {
    const texto = (evento.target as HTMLInputElement).value
    return texto === '' ? null : Number(texto)
}
</script>

<template>
    <div class="filtros">
        <div class="filtro filtro-cabecalho">
            <span></span>
            <span>tier</span>
            <span>modificador</span>
            <span class="centro">mín</span>
            <span class="centro">máx</span>
        </div>
        <label v-for="(filtro, indice) in filtros" :key="indice" class="filtro" :class="{ 'filtro-inativo': !filtro.ativo }">
            <input v-model="filtro.ativo" type="checkbox" class="marcador" />
            <span class="filtro-tier"><SeloTier :tier="filtro.tier" :afixo="filtro.afixo" /></span>
            <span class="filtro-texto">
                {{ filtro.texto }}
                <span v-if="ROTULO_ORIGEM[filtro.origem]" class="filtro-origem">{{ ROTULO_ORIGEM[filtro.origem] }}</span>
            </span>
            <input
                type="number"
                class="filtro-numero"
                :value="filtro.minimo ?? ''"
                :disabled="!filtro.ativo"
                placeholder="mín"
                aria-label="Valor mínimo"
                @input="filtro.minimo = lerNumero($event)"
            />
            <input
                type="number"
                class="filtro-numero"
                :value="filtro.maximo ?? ''"
                :disabled="!filtro.ativo"
                placeholder="máx"
                aria-label="Valor máximo"
                @input="filtro.maximo = lerNumero($event)"
            />
        </label>
    </div>
</template>

<style scoped>
.filtro {
    display: grid;
    grid-template-columns: 18px 30px minmax(0, 1fr) 58px 58px;
    gap: 10px;
    align-items: center;
    padding: 9px 0;
    border-top: 1px solid var(--borda);
    cursor: pointer;
}

.filtro-cabecalho {
    padding: 2px 0 6px;
    border-top: 0;
    font-size: 0.65625rem;
    font-weight: 600;
    color: var(--texto-suave);
    cursor: default;
}

.centro {
    text-align: center;
}

.filtro-tier {
    display: flex;
    justify-content: center;
}

.filtro-texto {
    font-size: 0.8125rem;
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
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

/* Checkbox desenhado à mão, o nativo do Windows destoa do resto. */
.marcador {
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

.filtro-numero {
    width: 100%;
    padding: 6px;
    border: 1px solid var(--borda-forte);
    border-radius: 8px;
    background: var(--fundo);
    color: var(--texto);
    font: inherit;
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    text-align: center;
}

.filtro-numero::placeholder {
    color: var(--texto-suave);
    opacity: 0.5;
}

.filtro-numero:disabled {
    opacity: 0.4;
}

.filtro-numero::-webkit-inner-spin-button {
    display: none;
}
</style>
