<script setup lang="ts">
import { computed } from 'vue'
import type { Jogo } from '@compartilhado/jogo'
import { escolherExibicao, proporcao } from '@compartilhado/ninja'
import Icone from '../componentes/Icone.vue'
import ProporcaoBulk from '../componentes/ProporcaoBulk.vue'
import type { ConsultaAtual } from '../consulta'
import { estado } from '../estado'
import { formatarQuantia, formatarValor, nomeMoeda } from '../formatacao'

const props = defineProps<{ jogo: Jogo; consulta: ConsultaAtual | null }>()
const emit = defineEmits<{ verAnuncios: [] }>()

const mercado = computed(() => estado.mercados[props.jogo])
const cotacao = computed(() => props.consulta?.preparada?.cotacao ?? null)

// Mesma leitura da tela de Currency Exchange do jogo, "você quer X, você paga Y".
const troca = computed(() => {
    if (!cotacao.value) return null
    const razao = proporcao(cotacao.value)
    const pilha = escolherExibicao(cotacao.value, cotacao.value.valor * cotacao.value.quantidade)
    return { ...razao, moeda: nomeMoeda(razao.moeda), pilha }
})
</script>

<template>
    <div class="pagina pagina-colunas">
        <section class="coluna">
            <div v-if="cotacao && troca" class="cartao troca surgir">
                <span class="rotulo">item copiado</span>
                <h2 class="troca-nome">{{ cotacao.nome }}</h2>

                <div class="troca-lados">
                    <div class="troca-lado">
                        <span class="troca-rotulo">você quer</span>
                        <span class="numero troca-valor">{{ formatarQuantia(troca.quero) }}</span>
                        <span class="troca-moeda">{{ cotacao.nome }}</span>
                    </div>
                    <Icone nome="bulk" :tamanho="20" class="troca-seta" />
                    <div class="troca-lado">
                        <span class="troca-rotulo">você paga</span>
                        <span class="numero troca-valor">{{ formatarQuantia(troca.pago) }}</span>
                        <span class="troca-moeda">{{ troca.moeda }}</span>
                    </div>
                </div>

                <div class="troca-razao">
                    <span class="troca-rotulo">market ratio</span>
                    <ProporcaoBulk :cotacao="cotacao" class="troca-razao-valor" />
                </div>

                <p v-if="cotacao.quantidade > 1" class="troca-pilha">
                    {{ formatarQuantia(cotacao.quantidade) }} na pilha valem <strong>{{ formatarValor(troca.pilha[0]) }}</strong>
                    <span>≈ {{ formatarValor(troca.pilha[1]) }}</span>
                </p>

                <button type="button" class="botao" @click="emit('verAnuncios')">
                    <Icone nome="busca" :tamanho="13" />
                    ver anúncios no trade
                </button>
            </div>

            <div v-else class="cartao vazio-bulk">
                <Icone nome="bulk" :tamanho="28" />
                <p>Copie uma moeda, fragmento ou carta no jogo para ver quanto ela rende na troca em pilha.</p>
            </div>

            <div class="cartao ajuda">
                <h2>como ler</h2>
                <p><strong>17,6 : 1 c</strong> quer dizer que 1 chaos compra 17,6 unidades do item.</p>
                <p><strong>1 : 210 c</strong> quer dizer que uma unidade custa 210 chaos.</p>
                <p>Os números vêm do poe.ninja, a média do dia. No Currency Exchange do jogo a oferta muda a cada troca.</p>
            </div>
        </section>

        <section class="coluna">
            <div class="cartao">
                <div class="cabecalho-cartao">
                    <h2>proporções do dia</h2>
                    <span v-if="mercado" class="selo">{{ mercado.liga }}</span>
                </div>

                <div v-if="estado.carregandoMercado[jogo] && !mercado" class="carregando" role="progressbar" aria-label="Carregando proporções"></div>
                <p v-else-if="estado.errosMercado[jogo]" class="mensagem mensagem-erro">{{ estado.errosMercado[jogo] }}</p>

                <table v-if="mercado?.bulk.length" class="tabela">
                    <thead>
                        <tr>
                            <th>item</th>
                            <th class="direita">proporção</th>
                            <th class="direita">cada</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in mercado.bulk" :key="item.nome" :class="{ 'linha-atual': item.nome === cotacao?.nome }">
                            <td>{{ item.nome }}</td>
                            <td class="direita"><ProporcaoBulk :cotacao="item" /></td>
                            <td class="direita suave">{{ formatarValor(escolherExibicao(item, item.valor)[0]) }}</td>
                        </tr>
                    </tbody>
                </table>
                <p v-else-if="mercado" class="vazio">O poe.ninja ainda não tem esses itens nessa liga.</p>
            </div>
        </section>
    </div>
</template>

<style scoped>
.troca {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.troca-nome {
    margin: -8px 0 0;
    font-family: var(--fonte-titulo);
    font-size: 1.25rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--raridade-moeda);
}

.troca-lados {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 12px;
}

.troca-lado {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 14px;
    border-radius: var(--raio-pequeno);
    background: var(--superficie-2);
    min-width: 0;
}

.troca-rotulo {
    font-size: 0.6875rem;
    color: var(--texto-suave);
}

.troca-valor {
    font-size: 1.75rem;
    line-height: 1.1;
}

.troca-moeda {
    font-size: 0.75rem;
    color: var(--texto-suave);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.troca-seta {
    color: var(--destaque);
}

.troca-razao {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 12px 14px;
    border: 1px solid var(--destaque-suave);
    border-radius: var(--raio-pequeno);
    background: var(--destaque-suave);
}

.troca-razao-valor {
    font-size: 1.5rem;
    color: var(--destaque-texto);
}

.troca-pilha {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--texto-suave);
}

.troca-pilha strong {
    color: var(--texto);
}

.troca-pilha span {
    margin-left: 6px;
}

.vazio-bulk {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 32px 24px;
    color: var(--texto-suave);
    text-align: center;
    font-size: 0.8125rem;
}

.vazio-bulk p {
    margin: 0;
    max-width: 320px;
}

.ajuda h2 {
    margin: 0 0 8px;
    font-family: var(--fonte-titulo);
    font-size: 0.9375rem;
    font-weight: 800;
}

.ajuda p {
    margin: 6px 0 0;
    font-size: 0.78125rem;
    color: var(--texto-suave);
}

.ajuda strong {
    color: var(--destaque-texto);
}

.suave {
    color: var(--texto-suave);
}

.linha-atual td {
    color: var(--destaque-texto);
}
</style>
