<script setup lang="ts">
import { computed } from 'vue'
import type { Item } from '@compartilhado/item'
import SeloTier from './SeloTier.vue'

const props = defineProps<{ item: Item; mostrarModificadores: boolean }>()

const CLASSE_RARIDADE: Partial<Record<Item['raridade'], string>> = {
    Magic: 'raridade-magico',
    Rare: 'raridade-raro',
    Unique: 'raridade-unico',
    Gem: 'raridade-gema',
    Currency: 'raridade-moeda',
    'Divination Card': 'raridade-moeda'
}

const classeRaridade = computed(() => CLASSE_RARIDADE[props.item.raridade] ?? '')

const rotulo = computed(() => {
    const partes = [props.item.classe]
    if (props.item.nivelItem !== undefined) partes.push(`ilvl ${props.item.nivelItem}`)
    if (props.item.pilha) partes.push(`pilha ${props.item.pilha.atual}/${props.item.pilha.maximo}`)
    return partes.join(' · ')
})
</script>

<template>
    <article class="item cartao">
        <span class="rotulo">{{ rotulo }}</span>
        <h1 class="item-nome" :class="classeRaridade">{{ item.nome ?? item.base }}</h1>
        <p v-if="item.nome" class="item-base">{{ item.base }}</p>

        <div v-if="$slots.default" class="item-extra">
            <slot />
        </div>

        <ul v-if="mostrarModificadores && item.modificadores.length" class="modificadores">
            <li
                v-for="(mod, indice) in item.modificadores"
                :key="indice"
                class="modificador"
                :class="{ 'modificador-base': mod.origem === 'implicito' || mod.origem === 'encantamento' }"
            >
                <SeloTier :tier="mod.tier" :afixo="mod.afixo" />
                <span>{{ mod.texto }}</span>
            </li>
        </ul>
    </article>
</template>

<style scoped>
.item-nome {
    margin: 4px 0 0;
    font-family: var(--fonte-titulo);
    font-size: 1.25rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.15;
}

.item-base {
    margin: 2px 0 0;
    font-size: 0.8125rem;
    color: var(--texto-suave);
}

.item-extra {
    margin-top: 12px;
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

.raridade-moeda {
    color: var(--raridade-moeda);
}

.modificadores {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 12px 0 0;
    padding: 12px 0 0;
    border-top: 1px solid var(--borda);
    list-style: none;
}

.modificador {
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-size: 0.78125rem;
    line-height: 1.35;
    color: var(--raridade-magico);
}

.modificador-base {
    color: var(--texto-suave);
}
</style>
