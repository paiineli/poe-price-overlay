import { app } from 'electron'
import { ENDERECO_REPOSITORIO } from '@compartilhado/app'

// A GGG pede um User-Agent que identifique a ferramenta de terceiro, e o poe.ninja recebe o mesmo.
export function agenteUsuario(): string {
    return `poe-price-overlay/${app.getVersion()} (+${ENDERECO_REPOSITORIO})`
}
