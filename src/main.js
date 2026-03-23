import '@/assets/css/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/display.css'
// import { VueTelegramPlugin } from 'vue-tg'
// import eruda from 'eruda'

// Инициализация eruda для отладки в tg
// eruda.init()

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)
// app.use(VueTelegramPlugin)
app.mount('#app')
