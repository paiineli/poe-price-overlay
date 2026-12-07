import { resolve } from 'node:path'
import { defineConfig } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

const alias = { '@compartilhado': resolve('src/compartilhado') }

// O electron-vite 5+ já deixa as dependências do main fora do bundle, o que os módulos nativos exigem.
export default defineConfig({
    main: { resolve: { alias } },
    preload: {},
    renderer: { resolve: { alias }, plugins: [vue()] }
})
