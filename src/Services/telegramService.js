// // Сервис для работы с Telegram WebApp

// let webApp = null
// let isInitialized = false
// let initPromise = null

// // Инициализация Telegram WebApp
// async function init() {
//   if (initPromise) {
//     return initPromise
//   }

//   initPromise = performInit()
//   return initPromise
// }

// async function performInit() {
//   try {
//     // Ждем загрузки SDK
//     while (!window.Telegram?.WebApp) {
//       await new Promise(resolve => setTimeout(resolve, 100))
//     }

//     webApp = window.Telegram.WebApp
    
//     // Готовим приложение
//     webApp.ready()
    
//     // Автоматическое открытие в полноэкранном режиме
//     try {
//       if (webApp.requestFullscreen) {
//         webApp.requestFullscreen()
//       } else {
//         webApp.expand()
//       }
//     } catch (error) {
//       // Не удалось открыть в полноэкранном режиме
//       // Fallback на expand
//       try {
//         webApp.expand()
//       } catch (expandError) {
//         // Не удалось развернуть приложение
//       }
//     }

//     isInitialized = true
//     // Telegram WebApp успешно инициализирован
    
//     return webApp
    
//   } catch (error) {
//     // Ошибка инициализации Telegram WebApp
//     throw error
//   }
// }

// // Получить экземпляр WebApp
// function getWebApp() {
//   return webApp
// }

// // Проверить доступность Telegram
// function isTelegramAvailable() {
//   return window.Telegram && window.Telegram.WebApp
// }

// // Получить данные пользователя
// function getUserData() {
//   if (!webApp || !webApp.initDataUnsafe) {
//     return null
//   }
//   return webApp.initDataUnsafe.user || null
// }

// // Получить все небезопасные данные
// function getInitDataUnsafe() {
//   if (!webApp) {
//     return null
//   }
//   return webApp.initDataUnsafe || null
// }

// // Проверить инициализацию
// function isReady() {
//   return isInitialized && webApp !== null
// }

// export default {
//   init,
//   getWebApp,
//   isTelegramAvailable,
//   getUserData,
//   getInitDataUnsafe,
//   isReady
// }
