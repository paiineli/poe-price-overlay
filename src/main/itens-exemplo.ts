import type { Jogo } from '@compartilhado/jogo'

// Itens no formato do Ctrl+C, para testar o overlay sem o jogo aberto.
export const ITENS_EXEMPLO: Record<Jogo, string> = {
    poe1: `Item Class: Body Armours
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
+20% to Fire Resistance (crafted)
`,

    poe2: `Item Class: Rings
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
}
