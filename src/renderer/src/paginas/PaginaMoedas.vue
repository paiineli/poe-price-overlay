<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NOME_JOGO, type Jogo } from '@compartilhado/jogo'
import { escolherExibicao } from '@compartilhado/ninja'
import { carregarMercado, estado } from '../estado'
import { formatarQuantia, formatarValor, siglaMoeda } from '../formatacao'

const props = defineProps<{ jogoInicial: Jogo }>()

const JOGOS: Jogo[] = ['poe1', 'poe2']

const jogo = ref<Jogo>(props.jogoInicial)
watch(() => props.jogoInicial, (novo) => (jogo.value = novo))
watch(jogo, (atual) => estado.mercados[atual] || carregarMercado(atual), { immediate: true })

const mercado = computed(() => estado.mercados[jogo.value])
</script>

<template>
    <div class="pagina">
        <div class="moedas-topo">
            <div class="abas">
                <button v-for="opcao in JOGOS" :key="opcao" type="button" class="aba" :aria-pressed="jogo === opcao" @click="jogo = opcao">
                    {{ NOME_JOGO[opcao] }}
                </button>
            </div>
            <span v-if="mercado" class="selo">poe.ninja · {{ mercado.liga }}</span>
        </div>

        <div v-if="estado.carregandoMercado[jogo] && !mercado" class="carregando" role="progressbar" aria-label="Carregando cotações"></div>
        <p v-if="estado.errosMercado[jogo]" class="mensagem mensagem-erro">{{ estado.errosMercado[jogo] }}</p>

        <div v-if="mercado" class="moedas surgir">
            <div class="cartao cambio">
                <span class="rotulo">câmbio do dia</span>
                <p class="numero cambio-valor">
                    1 {{ siglaMoeda(mercado.cambio.de) }} <span class="marca-ponto">=</span>
                    {{ formatarQuantia(mercado.cambio.quantia) }} {{ siglaMoeda(mercado.cambio.para) }}
                </p>
                <p class="cambio-legenda">A troca grande do jogo, a que define o preço de quase tudo.</p>
            </div>

            <div class="cartao">
                <div class="cabecalho-cartao">
                    <h2>moedas</h2>
                </div>
                <table v-if="mercado.moedas.length" class="tabela">
                    <thead>
                        <tr>
                            <th>moeda</th>
                            <th class="direita">valor</th>
                            <th class="direita">em outra moeda</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="moeda in mercado.moedas" :key="moeda.nome">
                            <td class="moeda-nome">{{ moeda.nome }}</td>
                            <td class="direita numero">{{ formatarValor(escolherExibicao(moeda, moeda.valor)[0]) }}</td>
                            <td class="direita suave">{{ formatarValor(escolherExibicao(moeda, moeda.valor)[1]) }}</td>
                        </tr>
                    </tbody>
                </table>
                <p v-else class="vazio">O poe.ninja ainda não tem cotação de moedas nessa liga.</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.moedas-topo {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
}

.moedas-topo .abas {
    width: 220px;
}

.moedas {
    display: grid;
    grid-template-columns: minmax(240px, 1fr) 2fr;
    gap: 16px;
    align-items: start;
}

.cambio-valor {
    margin: 8px 0 0;
    font-size: 2rem;
    line-height: 1.1;
}

.cambio-legenda {
    margin: 8px 0 0;
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.moeda-nome {
    color: var(--raridade-moeda);
}

.suave {
    color: var(--texto-suave);
}
</style>
