import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useGlobalStore = defineStore('globalStore', () => {
  const originalAnswerCollections = ref(null)

  // Реестр отвеченных вопросов: { [ключ вопроса]: { isRight, hintUsed } }.
  // Раньше здесь были два накопительных счётчика, и каждый вызов countAnswers их
  // увеличивал. Из-за этого повторный клик по «Проверить» мог как потерять ответ,
  // так и посчитать его дважды, а «Пройти заново» в той же вкладке уносило в новую
  // сессию сумму двух прохождений. Реестр хранит по одной записи на вопрос, поэтому
  // числитель и знаменатель ВЫВОДЯТСЯ, а не накапливаются.
  const answeredQuestions = ref({})

  const answeredTotal = computed(() => Object.keys(answeredQuestions.value).length)
  const rightAnswers = computed(
    () => Object.values(answeredQuestions.value).filter((a) => a.isRight).length
  )
  const wrongAnswers = computed(() => answeredTotal.value - rightAnswers.value)

  /**
   * Записать результат вопроса. Засчитывается ТОЛЬКО первая попытка, и только один
   * раз: вопрос, уже попавший в реестр, повторно не трогаем.
   * Подсказка до первой проверки = неверный ответ, но вопрос остаётся в знаменателе.
   */
  function registerAnswer(questionKey, { isRight, hintUsed }) {
    const key = String(questionKey ?? '')
    if (!key || key in answeredQuestions.value) return false
    answeredQuestions.value[key] = { isRight: Boolean(isRight) && !hintUsed, hintUsed: Boolean(hintUsed) }
    return true
  }

  function resetAnswers() {
    answeredQuestions.value = {}
  }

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
    answeredQuestions,
    answeredTotal,
    wrongAnswers,
    rightAnswers,
    registerAnswer,
    resetAnswers,
    contentAnswersCount,
    cprinScore,
    cprinScoreBranch,
    cprinScoreMax,
    cprinAnswerScores,
    cprinWeightedScores,
  }
})