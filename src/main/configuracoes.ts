import { readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { app } from 'electron'
import { CONFIGURACOES_PADRAO, type Configuracoes } from '@compartilhado/configuracoes'

let atuais: Configuracoes = CONFIGURACOES_PADRAO

function caminhoArquivo(): string {
    return join(app.getPath('userData'), 'configuracoes.json')
}

// Leitura síncrona porque acontece uma vez na subida, antes do atalho começar a escutar.
export function carregarConfiguracoes(): void {
    try {
        const salvas = JSON.parse(readFileSync(caminhoArquivo(), 'utf8')) as Partial<Configuracoes>
        // Campo novo de versão futura entra com o valor padrão em vez de ficar undefined.
        atuais = { ...CONFIGURACOES_PADRAO, ...salvas, atalho: { ...CONFIGURACOES_PADRAO.atalho, ...salvas.atalho } }
    } catch {
        // Primeira execução ou arquivo editado à mão e quebrado. O padrão assume.
        atuais = CONFIGURACOES_PADRAO
    }
}

export function obterConfiguracoes(): Configuracoes {
    return atuais
}

export async function salvarConfiguracoes(novas: Configuracoes): Promise<void> {
    atuais = novas
    await writeFile(caminhoArquivo(), JSON.stringify(novas, null, 2))
    aplicarInicioComWindows()
}

// O app empacotado é quem registra. Em desenvolvimento registraria o electron.exe do node_modules.
export function aplicarInicioComWindows(): void {
    if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: atuais.iniciarComWindows })
}
