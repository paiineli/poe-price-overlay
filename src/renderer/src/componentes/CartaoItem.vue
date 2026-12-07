<script setup lang="ts">
import { computed } from 'vue'
import type { Item, Modificador, OrigemModificador } from '@compartilhado/item'

const props = defineProps<{ item: Item; mostrarModificadores: boolean }>()

const CLASSE_RARIDADE: Partial<Record<Item['raridade'], string>> = {
    Magic: 'raridade-magico',
    Rare: 'raridade-raro',
    Unique: 'raridade-unico',
    Gem: 'raridade-gema'
}

// Origens que já ficam claras pelo bloco onde o mod aparece não ganham etiqueta.
const ROTULO_ORIGEM: Partial<Record<OrigemModificador, string>> = {
    encantamento: 'encantamento',
    craftado: 'craftado',
    fraturado: 'fraturado',
    runa: 'runa',
    profanado: 'profanado',
    flagelo: 'flagelo'
}

const classeRaridade = computed(() => CLASSE_RARIDADE[props.item.raridade] ?? '')

// Fatos que mudam o preço, na ordem em que o jogador costuma ler.
const fatos = computed(() => {
    const { item } = props
    const lista: string[] = []
    if (item.nivelItem !== undefined) lista.push(`ilvl ${item.nivelItem}`)
    if (item.tierMapa !== undefined) lista.push(`tier ${item.tierMapa}`)
    if (item.nivelGema !== undefined) lista.push(`nível ${item.nivelGema}`)
    if (item.qualidade) lista.push(`${item.qualidade}% qualidade`)
    if (item.engastes) lista.push(item.engastes.maiorLink > 1 ? `${item.engastes.maiorLink}L` : `${item.engastes.quantidade}S`)
    if (item.pilha) lista.push(`pilha ${item.pilha.atual}/${item.pilha.maximo}`)
    lista.push(...item.influencias.map((influencia) => influencia.toLowerCase()))
    if (item.sintetizado) lista.push('sintetizado')
    if (item.fraturado) lista.push('fraturado')
    if (item.naoIdentificado) lista.push('não identificado')
    if (item.espelhado) lista.push('espelhado')
    return lista
})

const modificadoresBase = computed(() => props.item.modificadores.filter(ehDaBase))
const modificadoresAdicionados = computed(() => props.item.modificadores.filter((mod) => !ehDaBase(mod)))

function ehDaBase(mod: Modificador): boolean {
    return mod.origem === 'implicito' || mod.origem === 'encantamento'
}
</script>

<template>
    <article class="item">
        <header>
            <span class="item-classe">{{ item.classe }}</span>
            <h1 class="item-nome" :class="classeRaridade">{{ item.nome ?? item.base }}</h1>
            <p v-if="item.nome" class="item-base">{{ item.base }}</p>
        </header>

        <ul v-if="fatos.length || item.corrompido" class="fatos">
            <li v-for="fato in fatos" :key="fato" class="fato">{{ fato }}</li>
            <li v-if="item.corrompido" class="fato fato-corrompido">corrompido</li>
        </ul>

        <ul v-if="mostrarModificadores && modificadoresBase.length" class="modificadores modificadores-base">
            <li v-for="(mod, indice) in modificadoresBase" :key="indice" class="modificador">
                {{ mod.texto }}
                <span v-if="ROTULO_ORIGEM[mod.origem]" class="modificador-origem">{{ ROTULO_ORIGEM[mod.origem] }}</span>
            </li>
        </ul>

        <ul v-if="mostrarModificadores && modificadoresAdicionados.length" class="modificadores">
            <li v-for="(mod, indice) in modificadoresAdicionados" :key="indice" class="modificador">
                {{ mod.texto }}
                <span v-if="ROTULO_ORIGEM[mod.origem]" class="modificador-origem">{{ ROTULO_ORIGEM[mod.origem] }}</span>
            </li>
        </ul>
    </article>
</template>

<style scoped>
.item {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.item-classe {
    font-size: 0.75rem;
    color: var(--texto-suave);
}

.item-nome {
    margin: 2px 0 0;
    font-family: var(--fonte-titulo);
    font-size: 1.25rem;
    font-weight: 700;
    line-height: 1.2;
}

.item-base {
    margin: 2px 0 0;
    color: var(--texto-suave);
}

.raridade-magico {
    color: var(--raridade-magico);
}

.raridade-raro {
    color: var(--raridade-raro);
}

.raridade-unico {
    color: var(--raridade-unico);
}

.raridade-gema {
    color: var(--raridade-gema);
}

.fatos {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.fato {
    padding: 2px 10px;
    border-radius: 999px;
    background: var(--superficie-2);
    color: var(--texto-suave);
    font-size: 0.75rem;
}

.fato-corrompido {
    background: var(--erro-suave);
    color: var(--erro);
}

.modificadores {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 12px 0 0;
    border-top: 1px solid var(--borda);
    list-style: none;
}

.modificadores-base .modificador {
    color: var(--texto-suave);
}

.modificador {
    font-size: 0.8125rem;
}

.modificador-origem {
    margin-left: 6px;
    font-size: 0.6875rem;
    color: var(--destaque-texto);
}
</style>
