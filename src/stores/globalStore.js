import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useGlobalStore = defineStore('globalStore', () => {
  const originalAnswerCollections = ref(null)
  const rightAnswers = ref(0)
  const wrongAnswers = ref(0)
  const contentAnswersCount = ref()

  // Взвешенная сумма баллов ЦПРИН (и любых будущих сценариев с числовой шкалой ответов).
  // Сбрасывается автоматически при первом отвеченном вопросе новой ветки (см. scoreBranch).
  const cprinScore = ref(0)
  const cprinScoreBranch = ref(null)
  const cprinScoreMax = ref(0)

  return {
    originalAnswerCollections,
    wrongAnswers,
    rightAnswers,
    contentAnswersCount,
    cprinScore,
    cprinScoreBranch,
    cprinScoreMax,
  }
})