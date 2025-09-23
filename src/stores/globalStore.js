import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useGlobalStore = defineStore('globalStore', () => {
  const originalAnswerCollections = ref(null)
  const rightAnswers = ref(0)
  const wrongAnswers = ref(0)
  const contentAnswersCount = ref()

  const isCheckboxLoaded = ref(false)

  return {
    originalAnswerCollections,
    wrongAnswers,
    rightAnswers,
    contentAnswersCount,
    isCheckboxLoaded
  }
})