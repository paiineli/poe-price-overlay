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
        chave: 'poe1-avancado',
        rotulo: 'PoE 1, elmo raro (texto avançado)',
        jogo: 'poe1',
        texto: `Item Class: Helmets
Rarity: Rare
Skull Horn
Ancient Mask
--------
Evasion Rating: 626 (augmented)
Energy Shield: 126 (augmented)
--------
Requirements:
Level: 78
Dex: 155
Int: 116
--------
Sockets: G-W-G-W 
--------
Item Level: 86
--------
{ Prefix Modifier "The Elder's" (Tier: 1) — Damage, Gem }
Socketed Gems are Supported by Level 20 Concentrated Effect Support — Unscalable Value
23(23-25)% increased Area Damage
{ Prefix Modifier "Fecund" (Tier: 1) — Life }
+136(130-144) to maximum Life
{ Prefix Modifier "Illusory" (Tier: 1) — Defences, Evasion, Energy Shield }
100(92-100)% increased Evasion and Energy Shield
{ Suffix Modifier "of the Lightning" (Tier: 2) — Elemental, Lightning, Resistance }
+43(42-45)% to Lightning Resistance
{ Suffix Modifier "of the Polymath" (Tier: 1) — Attribute }
+56(56-60) to Intelligence
{ Suffix Modifier "of Exile" (Tier: 2) — Chaos, Resistance }
+26(26-30)% to Chaos Resistance
--------
Elder Item`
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
