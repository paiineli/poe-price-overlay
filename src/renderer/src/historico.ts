import type { ItemCopiadoPayload } from '@compartilhado/ipc'

export interface EntradaHistorico {
    id: number
    payload: ItemCopiadoPayload
    copiadoEm: number
    // Preenchido quando a busca termina. Fica nulo se a busca falhou ou o jogador fechou antes.
    preco: string | null
}

// Só na memória da janela, que fica viva escondida enquanto o app roda. Fechar o app limpa.
export const LIMITE_HISTORICO = 20
