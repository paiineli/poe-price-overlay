import type { Jogo } from '@compartilhado/jogo'

export interface ItemExemplo {
    chave: string
    rotulo: string
    jogo: Jogo
    texto: string
}

// Itens no formato do Ctrl+C, para testar o overlay sem o jogo aberto. Um raro vai ao trade, a moeda ao poe.ninja.
export const ITENS_EXEMPLO: ItemExemplo[] = [
    {
        chave: 'poe1-raro',
        rotulo: 'PoE 1, armadura rara',
        jogo: 'poe1',
        texto: `Item Class: Body Armours
Rarity: Rare
Grim Shell
Astral Plate
--------
Quality: +20% (augmented)
Armour: 1311 (augmented)
--------
Requirements:
Level: 62
Str: 180
--------
Sockets: R-R-G B
--------
Item Level: 86
--------
+10% to all Elemental Resistances (implicit)
--------
+92 to maximum Life
+36% to Cold Resistance
+30% to Lightning Resistance
+20% to Fire Resistance (crafted)`
    },
    {
        chave: 'poe1-moeda',
        rotulo: 'PoE 1, divine orb',
        jogo: 'poe1',
        texto: `Item Class: Stackable Currency
Rarity: Currency
Divine Orb
--------
Stack Size: 7/20
--------
Randomises the numeric values of the random modifiers on an item
--------
Right click this item then left click a magic, rare or unique item to apply it.`
    },
    {
        chave: 'poe2-raro',
        rotulo: 'PoE 2, anel raro',
        jogo: 'poe2',
        texto: `Item Class: Rings
Rarity: Rare
Gale Loop
Sapphire Ring
--------
Requires: Level 52
--------
Item Level: 79
--------
+19% to Cold Resistance (implicit)
--------
+68 to maximum Life
+31% to Fire Resistance
+24% to Lightning Resistance
+14 to Dexterity
12% increased Rarity of Items found`
    },
    {
        chave: 'poe2-moeda',
        rotulo: 'PoE 2, exalted orb',
        jogo: 'poe2',
        texto: `Item Class: Stackable Currency
Rarity: Currency
Exalted Orb
--------
Stack Size: 12/20
--------
Augments a Rare item with a new random modifier
--------
Right click this item then left click a rare item to apply it. Rare items can have up to six random modifiers.`
    }
]
