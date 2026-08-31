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
  // Баллы по каждому вопросу ветки: { [номер вопроса]: балл }. Нужны «сложной форме»
  // рекомендаций (ТЗ-дополнение-3, п.2) — какие пункты показать родителю.
  const cprinAnswerScores = ref({})
  // Взвешенный вклад каждого вопроса (балл × коэффициент темы). Сумма считается
  // отсюда ПЕРЕСЧЁТОМ, а не накоплением — иначе возврат по «Предыдущий вопрос»
  // (ТЗ-дополнение-2, п.5) прибавлял бы балл за один вопрос дважды.
  const cprinWeightedScores = ref({})

  return {
    originalAnswerCollections,
    wrongAnswers,
    rightAnswers,
    contentAnswersCount,
    cprinScore,
    cprinScoreBranch,
    cprinScoreMax,
    cprinAnswerScores,
    cprinWeightedScores,
  }
})