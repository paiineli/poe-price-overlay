import { createApp } from 'vue'
import App from './App.vue'
import TelaAtualizacao from './TelaAtualizacao.vue'
import './estilos/tokens.css'
import './estilos/base.css'
import './estilos/componentes.css'

// A janelinha de atualização carrega o mesmo index.html com #atualizacao.
createApp(location.hash === '#atualizacao' ? TelaAtualizacao : App).mount('#app')
