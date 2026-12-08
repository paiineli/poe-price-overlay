import type { SituacaoLimite } from '@compartilhado/trade'

interface Regra {
    maximo: number
    periodoMs: number
}

// Esperar mais que isso deixaria o overlay parado. Acima disso a consulta falha com o tempo na mensagem.
const ESPERA_MAXIMA_MS = 10_000

export class LimiteAtingido extends Error {
    constructor(readonly segundos: number) {
        super(`Limite do trade atingido, tente de novo em ${segundos}s.`)
    }
}

// Cada política do trade (busca e fetch) tem regras próprias, lidas dos cabeçalhos X-Rate-Limit-Ip.
// Começa com os valores conhecidos e passa a usar o que a API devolver.
export class LimiteRequisicoes {
    private regras: Regra[]
    private historico: number[] = []
    private bloqueadoAte = 0

    constructor(regrasIniciais: Regra[]) {
        this.regras = regrasIniciais
    }

    async aguardarVez(): Promise<void> {
        const agora = Date.now()
        if (this.bloqueadoAte > agora) throw new LimiteAtingido(Math.ceil((this.bloqueadoAte - agora) / 1000))

        const espera = this.calcularEspera(agora)
        if (espera > ESPERA_MAXIMA_MS) throw new LimiteAtingido(Math.ceil(espera / 1000))
        if (espera > 0) await new Promise((resolve) => setTimeout(resolve, espera))

        this.historico.push(Date.now())
    }

    registrarResposta(cabecalhos: Headers, status: number): void {
        const regras = cabecalhos.get('x-rate-limit-ip')
        if (regras) this.regras = lerRegras(regras)

        // 429 traz o castigo em Retry-After. Ninguém tenta de novo antes disso.
        if (status === 429) {
            const segundos = Number(cabecalhos.get('retry-after') ?? 60)
            this.bloqueadoAte = Date.now() + segundos * 1000
        }

        const periodoMaisLongo = Math.max(...this.regras.map((regra) => regra.periodoMs))
        this.historico = this.historico.filter((momento) => Date.now() - momento < periodoMaisLongo)
    }

    // A regra mais perto de estourar é a que a tela mostra. Bloqueio por 429 ganha de tudo.
    situacao(): SituacaoLimite {
        const agora = Date.now()
        let maisCheia = { usadas: 0, maximo: this.regras[0]?.maximo ?? 1, periodoS: Math.round((this.regras[0]?.periodoMs ?? 0) / 1000) }
        for (const regra of this.regras) {
            const usadas = this.historico.filter((momento) => agora - momento < regra.periodoMs).length
            if (usadas / regra.maximo > maisCheia.usadas / maisCheia.maximo) {
                maisCheia = { usadas, maximo: regra.maximo, periodoS: Math.round(regra.periodoMs / 1000) }
            }
        }
        const espera = Math.max(this.bloqueadoAte - agora, this.calcularEspera(agora))
        return { ...maisCheia, liberaEm: espera > 0 ? agora + espera : null }
    }

    private calcularEspera(agora: number): number {
        let espera = 0
        for (const regra of this.regras) {
            const dentroDoPeriodo = this.historico.filter((momento) => agora - momento < regra.periodoMs)
            if (dentroDoPeriodo.length < regra.maximo) continue
            // Libera quando a requisição mais antiga que ainda conta sair da janela.
            const maisAntiga = dentroDoPeriodo[dentroDoPeriodo.length - regra.maximo]
            espera = Math.max(espera, maisAntiga + regra.periodoMs - agora)
        }
        return espera
    }
}

// "5:10:60,15:60:300" é máximo:período em segundos:castigo, separado por vírgula.
function lerRegras(texto: string): Regra[] {
    return texto.split(',').map((parte) => {
        const [maximo, periodo] = parte.split(':').map(Number)
        return { maximo, periodoMs: periodo * 1000 }
    })
}
