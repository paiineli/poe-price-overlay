<script setup lang="ts">
import { ref } from 'vue'
import type { Anuncio } from '@compartilhado/trade'
import { formatarPreco, tempoDesde } from '../formatacao'
import Icone from './Icone.vue'

defineProps<{ anuncios: Anuncio[] }>()

const copiado = ref<string | null>(null)

function copiarWhisper(anuncio: Anuncio): void {
    if (!anuncio.whisper) return
    window.overlay.copiarTexto(anuncio.whisper)
    copiado.value = anuncio.id
    setTimeout(() => {
        if (copiado.value === anuncio.id) copiado.value = null
    }, 1500)
}
</script>

<template>
    <ul class="anuncios cartao">
        <li v-for="anuncio in anuncios" :key="anuncio.id" class="anuncio">
            <span class="anuncio-preco">{{ formatarPreco(anuncio.valor, anuncio.moeda) }}</span>
            <span class="anuncio-vendedor" :class="{ 'anuncio-online': anuncio.online }">{{ anuncio.vendedor }}</span>
            <span class="anuncio-tempo">{{ tempoDesde(anuncio.indexadoEm) }}</span>
            <button
                v-if="anuncio.whisper"
                type="button"
                class="anuncio-copiar"
                :class="{ 'anuncio-copiado': copiado === anuncio.id }"
                :title="copiado === anuncio.id ? 'Copiado, cole no chat do jogo' : 'Copiar mensagem para o vendedor'"
                @click="copiarWhisper(anuncio)"
            >
                <Icone :nome="copiado === anuncio.id ? 'confirmar' : 'copiar'" :tamanho="13" />
            </button>
        </li>
    </ul>
</template>

<style scoped>
.anuncios {
    margin: 0;
    padding: 2px 14px;
    list-style: none;
}

.anuncio {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    border-top: 1px solid var(--borda);
    font-size: 0.8125rem;
}

.anuncio:first-child {
    border-top: 0;
}

.anuncio-preco {
    flex: none;
    width: 64px;
    font-weight: 700;
    color: var(--destaque-texto);
    font-variant-numeric: tabular-nums;
}

.anuncio-vendedor {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.anuncio-vendedor::before {
    content: "";
    flex: none;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--texto-suave);
}

.anuncio-online::before {
    background: var(--ok);
}

.anuncio-tempo {
    flex: none;
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

.anuncio-copiar {
    flex: none;
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: var(--superficie-2);
    color: var(--texto-suave);
    transition: color var(--transicao);
}

.anuncio-copiar:hover {
    color: var(--texto);
}

.anuncio-copiado {
    background: var(--ok-suave);
    color: var(--ok);
}
</style>
