// Erro previsível (limite do trade, API fora) não vira exceção. Volta a mensagem pronta para a tela.
export type Resultado<T> = { sucesso: true; valor: T } | { sucesso: false; mensagem: string }

export function sucesso<T>(valor: T): Resultado<T> {
    return { sucesso: true, valor }
}

export function falha<T>(mensagem: string): Resultado<T> {
    return { sucesso: false, mensagem }
}
