<script setup lang="ts">
import { NOME_JOGO } from '@compartilhado/jogo'
import type { ConsultaAtual } from '../consulta'
import { tempoDesde } from '../formatacao'

defineProps<{ entradas: ConsultaAtual[] }>()
const emit = defineEmits<{ abrir: [consulta: ConsultaAtual] }>()

function nomeDoItem(consulta: ConsultaAtual): string {
    const item = consulta.payload.item
    return item ? (item.nome ?? item.base) : 'item não reconhecido'
}
</script>

<template>
    <div class="pagina">
        <div v-if="entradas.length" class="cartao">
            <div class="cabecalho-cartao">
                <h2>itens consultados</h2>
                <span class="selo">some ao fechar o app</span>
            </div>
            <table class="tabela tabela-clicavel">
                <thead>
                    <tr>
                        <th>item</th>
                        <th>jogo</th>
                        <th class="direita">preço</th>
                        <th class="direita">quando</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="consulta in entradas" :key="consulta.numero" @click="emit('abrir', consulta)">
                        <td>
                            <span class="item-nome">{{ nomeDoItem(consulta) }}</span>
                            <span v-if="consulta.payload.item?.nome" class="item-base">{{ consulta.payload.item.base }}</span>
                        </td>
                        <td class="suave">{{ NOME_JOGO[consulta.payload.jogo] }}</td>
                        <td class="direita numero">{{ consulta.preco ?? '' }}</td>
                        <td class="direita suave">{{ tempoDesde(new Date(consulta.copiadoEm).toISOString()) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p v-else class="vazio">Os itens que você consultar aparecem aqui. Clique num deles para rever os filtros e os anúncios sem buscar de novo.</p>
    </div>
</template>

<style scoped>
.item-nome {
    font-weight: 600;
}

.item-base {
    margin-left: 8px;
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.suave {
    color: var(--texto-suave);
}
</style>
