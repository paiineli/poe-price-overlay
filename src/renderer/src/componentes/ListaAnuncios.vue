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
    <table class="tabela">
        <thead>
            <tr>
                <th>preço</th>
                <th>vendedor</th>
                <th>ilvl</th>
                <th>listado</th>
                <th></th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="anuncio in anuncios" :key="anuncio.id">
                <td class="preco">{{ formatarPreco(anuncio.valor, anuncio.moeda) }}</td>
                <td class="vendedor" :class="{ 'vendedor-online': anuncio.online }">{{ anuncio.vendedor }}</td>
                <td class="suave">{{ anuncio.nivelItem ?? '' }}</td>
                <td class="suave">{{ tempoDesde(anuncio.indexadoEm) }}</td>
                <td class="acao">
                    <button
                        v-if="anuncio.whisper"
                        type="button"
                        class="copiar"
                        :class="{ 'copiar-feito': copiado === anuncio.id }"
                        :title="copiado === anuncio.id ? 'Copiado, cole no chat do jogo' : 'Copiar mensagem para o vendedor'"
                        @click="copiarWhisper(anuncio)"
                    >
                        <Icone :nome="copiado === anuncio.id ? 'confirmar' : 'copiar'" :tamanho="14" />
                    </button>
                </td>
            </tr>
        </tbody>
    </table>
</template>

<style scoped>
.preco {
    font-weight: 700;
    color: var(--destaque-texto);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.vendedor {
    max-width: 180px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.vendedor::before {
    content: "";
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-right: 7px;
    border-radius: 50%;
    background: var(--texto-suave);
    vertical-align: middle;
}

.vendedor-online::before {
    background: var(--ok);
}

.suave {
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.acao {
    width: 34px;
}

.copiar {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: var(--superficie-2);
    color: var(--texto-suave);
    transition: color var(--transicao);
}

.copiar:hover {
    color: var(--texto);
}

.copiar-feito {
    background: var(--ok-suave);
    color: var(--ok);
}
</style>
