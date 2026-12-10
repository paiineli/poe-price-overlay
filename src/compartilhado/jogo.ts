export type Jogo = 'poe1' | 'poe2'

export const JOGOS: readonly Jogo[] = ['poe1', 'poe2']

export const NOME_JOGO: Record<Jogo, string> = {
    poe1: 'PoE 1',
    poe2: 'PoE 2'
}
