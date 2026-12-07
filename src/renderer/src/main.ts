import { createApp } from 'vue'
import App from './App.vue'
import TelaConfiguracoes from './componentes/TelaConfiguracoes.vue'
import './estilos/tokens.css'
import './estilos/base.css'
import './estilos/componentes.css'

// Overlay e configurações carregam o mesmo index.html, e o hash da janela escolhe a tela.
const tela = location.hash === '#configuracoes' ? TelaConfiguracoes : App

createApp(tela).mount('#app')
