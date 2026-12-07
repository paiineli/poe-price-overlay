<script setup lang="ts">
import type { Anuncio } from '@compartilhado/trade'
import { formatarPreco, tempoDesde } from '../formatacao'

defineProps<{ anuncios: Anuncio[] }>()
</script>

<template>
    <ol class="anuncios">
        <li v-for="anuncio in anuncios" :key="anuncio.id" class="anuncio">
            <span class="anuncio-preco">{{ formatarPreco(anuncio.valor, anuncio.moeda) }}</span>
            <span class="anuncio-vendedor">
                <span class="anuncio-status" :class="{ 'anuncio-status-online': anuncio.online }" />
                {{ anuncio.vendedor }}
            </span>
            <span class="anuncio-idade">{{ tempoDesde(anuncio.indexadoEm) }}</span>
        </li>
    </ol>
</template>

<style scoped>
.anuncios {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
}

.anuncio {
    display: grid;
    grid-template-columns: 84px 1fr auto;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    border-bottom: 1px solid var(--borda);
    font-size: 0.8125rem;
}

.anuncio:last-child {
    border-bottom: 0;
}

.anuncio-preco {
    font-weight: 700;
    color: var(--destaque-texto);
}

.anuncio-vendedor {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    overflow: hidden;
    color: var(--texto-suave);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.anuncio-status {
    flex: none;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--texto-suave);
}

.anuncio-status-online {
    background: var(--ok);
}

.anuncio-idade {
    font-size: 0.75rem;
    color: var(--texto-suave);
}
</style>
