/**
 * Симуляция прохождения сценария для dev-тестов (запуск из MainGame: Q+W+T).
 * Логика намеренно вынесена из Vue-компонента.
 * Действия по JSON не «чиним»: неверные поля (например internal_id вместо internalId) должны проявляться как остановка/залипание — так и задумано для поиска ошибок контента.
 * Итоговая модалка по summary только в MainGame и только через колбэки автопрохода — не в этом файле.
 */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Пауза между тиками автопрохода — одна на оба режима (Q+W+T и Q+W+Y).
 * Раньше у Q+W+T она была 450 мс против 200 мс у Q+W+Y, и прогон с неверными
 * ответами тянулся вдвое дольше без всякой причины.
 */
export const AUTOPLAY_TICK_DELAY_MS = 200

export function findContentBlocks(content, componentName) {
  if (!Array.isArray(content)) return []
  return content.filter((item) => item?.componentName === componentName)
}

export function getFirstContentBlock(content, componentName) {
  return findContentBlocks(content, componentName)[0] ?? null
}

/** Как в UI: без догадок по полям JSON — только явные name / internalId. */
export function normalizeNavAction(action) {
  if (!action || typeof action !== 'object') return null
  if (action.name) return action
  if (action.internalId !== undefined && action.internalId !== null) {
    return { ...action, name: 'moveToStep' }
  }
  return null
}

/**
 * Кнопки навигации: при одной кнопке — любая; иначе moveToStep > next > previous.
 */
export function pickNavButton(buttonsList) {
  if (!Array.isArray(buttonsList) || !buttonsList.length) return null
  if (buttonsList.length === 1) {
    const raw = buttonsList[0]?.action
    const a = normalizeNavAction(raw)
    return a ? { button: buttonsList[0], action: a } : null
  }
  const normalized = buttonsList
    .map((button) => ({ button, action: normalizeNavAction(button?.action) }))
    .filter((x) => x.action?.name)

  const pick = (name) => normalized.find((x) => x.action.name === name)
  return pick('moveToStep') || pick('next') || pick('previous') || normalized[0] || null
}

/** Все кнопки со всех блоков ContentButtons на шаге (порядок как в JSON). */
export function collectButtonsListsFromContent(content) {
  const merged = []
  for (const block of findContentBlocks(content, 'ContentButtons')) {
    const list = block?.componentData?.buttonsList
    if (Array.isArray(list)) merged.push(...list)
  }
  return merged
}

export function pickNavButtonFromContent(content) {
  return pickNavButton(collectButtonsListsFromContent(content))
}

export function getNextButtonActionFromContent(content) {
  const picked = pickNavButtonFromContent(content)
  return picked?.action ?? null
}

/**
 * Кнопка, которой отправляется ответ на вопрос.
 *
 * Обычный порядок навигации (moveToStep > next) здесь не годится: на шаге с вопросом
 * «Назад» часто оформлен как moveToStep на шаг-хаб (осмотр), а «Далее» — как next с
 * checkQuestion. По навигационному приоритету выбиралась именно «Назад»: ответ уходил
 * без проверки, шаг не засчитывался, а автопроход возвращало на хаб — и дальше он
 * ходил по кругу «хаб → вопрос → хаб».
 *
 * Поэтому берём ту кнопку, которая реально проверяет вопрос (checkQuestion), и только
 * если такой нет — обычную «вперёд». Кнопки «назад» не берём никогда.
 */
export function pickAnswerSubmitAction(content) {
  const normalized = collectButtonsListsFromContent(content)
    .map((button) => normalizeNavAction(button?.action))
    .filter((action) => action?.name && action.name !== 'previous')

  const byName = (list, name) => list.find((a) => a.name === name) ?? null
  const checking = normalized.filter((a) => a.checkQuestion === true)

  return (
    byName(checking, 'next') ||
    byName(checking, 'moveToStep') ||
    checking[0] ||
    byName(normalized, 'next') ||
    null
  )
}

/** Как ContentCorridor.vue: двери с blurLabel отключены. */
export function isCorridorDoorInteractive(door) {
  if (!door || typeof door !== 'object') return false
  if (door.blurLabel === true) return false
  return Boolean(normalizeNavAction(door.action)?.name)
}

/** Строго: moveToStep и положительный internalId (как в конструкторе для «реального» перехода). */
export function hasCorridorDoorTransition(action) {
  const a = normalizeNavAction(action)
  if (!a || a.name !== 'moveToStep') return false
  const id = Number(a.internalId)
  return Number.isFinite(id) && id > 0
}

/**
 * Действие на двери, которое реально эмитит ContentCorridor при клике (как кнопка навигации).
 * Включая next/previous — иначе при markCompletedDoors: false дверь не попадала в автоклик.
 */
export function isCorridorDoorNavAction(action) {
  if (hasCorridorDoorTransition(action)) return true
  const a = normalizeNavAction(action)
  if (!a?.name) return false
  return a.name === 'next' || a.name === 'previous'
}

/**
 * Дверь для автоклика: приоритет у moveToStep / next / previous на двери,
 * затем autoplayPreferred / simulationPick, затем прочие интерактивные действия.
 *
 * При markCompletedDoors учитывается только ещё не пройденная (!isComplete).
 * Без markCompletedDoors — дверь только с явной навигацией (не tier 1 «прочее»).
 */
export function getNextCorridorDoorClick(corridorComponentData) {
  const cd = corridorComponentData
  if (!cd || !Array.isArray(cd.doors) || !cd.doors.length) return null
  const mark = cd.markCompletedDoors === true

  const candidates = []
  for (let i = 0; i < cd.doors.length; i += 1) {
    const door = cd.doors[i]
    if (!isCorridorDoorInteractive(door)) continue
    if (mark && door.isComplete === true) continue
    const preferred = door.autoplayPreferred === true || door.simulationPick === true
    const tier = preferred ? -1 : (isCorridorDoorNavAction(door.action) ? 0 : 1)
    candidates.push({ door, index: i, tier })
  }
  if (!candidates.length) return null

  if (!mark) {
    const picks = candidates.filter((c) => c.tier <= 0)
    if (!picks.length) return null
    picks.sort((a, b) => a.tier - b.tier || a.index - b.index)
    return picks[0]
  }

  candidates.sort((a, b) => a.tier - b.tier || a.index - b.index)
  return candidates[0]
}

function clearAnswersSelection(answersData) {
  if (!answersData?.answersList) return
  for (const a of answersData.answersList) {
    a.isChecked = false
  }
}

function applyCollectionSelection(answersData, collection) {
  clearAnswersSelection(answersData)
  if (!collection?.selectedIdList || !answersData?.answersList) return
  const set = new Set(collection.selectedIdList)
  for (const a of answersData.answersList) {
    if (set.has(a.id)) a.isChecked = true
  }
}

/**
 * Подбор неверной комбинации (обычный answersList).
 */
export function setWrongSelection(answersData) {
  if (!answersData?.answersList?.length) return false
  if (answersData.answerCollections?.length) {
    const wrongCol = answersData.answerCollections.find((c) => c && c.isRight === false)
    if (wrongCol) {
      applyCollectionSelection(answersData, wrongCol)
      return true
    }
    const rightCol = answersData.answerCollections.find((c) => c && c.isRight === true)
    if (rightCol) {
      applyCollectionSelection(answersData, rightCol)
      for (const a of answersData.answersList) {
        if (!a.notRequired) a.isChecked = !a.isChecked
      }
      return true
    }
  }

  const list = answersData.answersList.filter((x) => !x.notRequired)
  if (!list.length) return false

  clearAnswersSelection(answersData)

  if (answersData.multiple) {
    const wrongOnes = list.filter((x) => !x.isRight && !x.isRightAlt)
    if (wrongOnes.length) {
      wrongOnes.forEach((x) => {
        x.isChecked = true
      })
      return true
    }
    const any = list[0]
    if (any) any.isChecked = true
    return !!any
  }

  const wrongSingle = list.find((x) => !x.isRight && !x.isRightAlt)
  if (wrongSingle) {
    wrongSingle.isChecked = true
    return true
  }
  const neutral = list.find((x) => !x.isRight && x.isRightAlt)
  if (neutral) {
    neutral.isChecked = true
    return true
  }
  return false
}

/**
 * Верная комбинация для answersList / answerCollections.
 */
export function setCorrectSelection(answersData) {
  if (!answersData?.answersList?.length) return false
  if (answersData.answerCollections?.length) {
    const rightCol = answersData.answerCollections.find((c) => c && c.isRight === true)
    if (rightCol) {
      applyCollectionSelection(answersData, rightCol)
      return true
    }
  }

  clearAnswersSelection(answersData)
  const list = answersData.answersList.filter((x) => !x.notRequired)
  for (const a of list) {
    if (a.isRight) a.isChecked = true
  }
  if (answersData.multiple) {
    return list.some((x) => x.isRight && x.isChecked)
  }
  const one = list.find((x) => x.isRight)
  if (one) {
    one.isChecked = true
    return true
  }
  return false
}

function getCheckedCorrectSingle(answersData) {
  const list = answersData?.answersList
  if (!Array.isArray(list)) return null
  const candidates = list.filter((x) => x?.isChecked && x.isRight)
  return candidates[0] ?? null
}

/**
 * Как ContentAnswers.vue: одиночный выбор → chooseAction / emit action.
 */
export function syncSingleAnswerSideEffects(answersData, chooseAction, doAction) {
  if (!answersData || answersData.multiple || answersData.isComplete) return
  const selected = answersData.answersList?.find((x) => x?.isChecked)
  if (!selected) return
  if (selected.action && selected.action.clickAction) {
    doAction(selected.action)
  } else if (selected.action && typeof chooseAction === 'function') {
    chooseAction(selected.action)
  }
}

export function findDoAnswerActionInContent(content) {
  const blocks = findContentBlocks(content, 'ContentButtons')
  for (const block of blocks) {
    const list = block?.componentData?.buttonsList
    if (!Array.isArray(list)) continue
    const found = list.find((b) => b?.action?.name === 'doAnswerAction')
    if (found) return found.action
  }
  return null
}

function satisfyMinimalBlocking(content) {
  if (!Array.isArray(content)) return
  for (const item of content) {
    if (item.componentName === 'ContentAcceptCheckbox' && item.componentData && !item.componentData.isAccepted) {
      item.componentData.isAccepted = true
    }
  }
}

/**
 * @param {object} deps
 * @param {() => object|null} deps.getActualView
 * @param {() => any[]} deps.getGameQuestions
 * @param {() => number} deps.getStep
 * @param {() => number} deps.getQuestionTypeId
 * @param {(action: object) => Promise<void>} deps.doAction
 * @param {(action: object) => void} [deps.chooseAction]
 * @param {() => void} deps.closeModalHint
 * @param {() => boolean} deps.isModalHintVisible
 * @param {(fn: () => void) => Promise<void>} [deps.nextTick]
 * @param {number} [deps.tickDelayMs]
 * @param {number} [deps.maxTicks]
 * @param {number} [deps.maxWrongHintAttempts]
 * @param {boolean} [deps.skipHintPhase] — пропустить фазу неверных ответов, сразу ставить правильные (Q+W+Y)
 * @param {() => void} [deps.onAutoplayStart] — только Q+W+T: сброс отчёта перед прогоном
 * @param {() => void} [deps.onAutoplayStoppedLastStep] — достигнут последний шаг сценария (перед stop)
 * @param {(info: { reason: string, tickIndex: number, stepIndex: number, totalSteps: number, internalId?: number, wrongHintSubmits: number, detail?: string }) => void} [deps.onAutoplayEnd] — любая остановка автопрохода (кроме тихого stop из onBeforeUnmount)
 */
export function createScenarioAutoplayRunner(deps) {
  const {
    getActualView,
    getGameQuestions,
    getStep,
    getQuestionTypeId,
    doAction,
    chooseAction = () => {},
    closeModalHint,
    isModalHintVisible,
    nextTick = async (fn) => {
      fn()
    },
    tickDelayMs = AUTOPLAY_TICK_DELAY_MS,
    maxTicks = 4000,
    maxWrongHintAttempts = 30,
    skipHintPhase = false,
    onAutoplayStart,
    onAutoplayStoppedLastStep,
    onAutoplayEnd
  } = deps

  let running = false
  let timeoutId = null
  let tickIndex = 0
  let stallTicks = 0
  let lastSignature = ''
  let wrongHintSubmitsTotal = 0

  const stop = () => {
    running = false
    if (timeoutId != null) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  const isRunning = () => running

  const terminate = (reason, extra = {}) => {
    if (!running) return
    const questions = getGameQuestions()
    const stepIndex = getStep()
    const totalSteps = Array.isArray(questions) ? questions.length : 0
    const q = questions?.[stepIndex]
    const internalId = q?.internal_id
    onAutoplayEnd?.({
      reason,
      tickIndex,
      stepIndex,
      totalSteps,
      internalId,
      wrongHintSubmits: wrongHintSubmitsTotal,
      ...extra
    })
    stop()
  }

  const abortUser = () => terminate('manual')

  /** Как нажатие «Понятно» в ModalHint: короткая пауза, затем закрытие.
   *  Пауза — тот же тик, что и везде: секунда на каждую подсказку заметно
   *  растягивала прогон, а ничего, кроме «дать модалке отрисоваться», она не делала. */
  const closeHintModalAfterDelay = async () => {
    if (!isModalHintVisible()) return
    await sleep(tickDelayMs)
    if (!running) return
    closeModalHint()
    await nextTick(() => {})
  }

  const stepSignature = () => {
    const q = getGameQuestions()?.[getStep()]
    const id = q?.internal_id
    const view = getActualView()
    const content = view?.content
    const answers = getFirstContentBlock(content, 'ContentAnswers')
    const complete = answers?.componentData?.isComplete
    return `${id}|${complete}|${isModalHintVisible()}`
  }

  const scheduleAfter = (fn, ms) =>
    new Promise((resolve) => {
      timeoutId = setTimeout(async () => {
        timeoutId = null
        await fn()
        resolve()
      }, ms)
    })

  const runOneTick = async () => {
    if (!running) return

    tickIndex += 1
    if (tickIndex > maxTicks) {
      console.warn('[scenarioAutoplay] maxTicks, stop')
      terminate('max_ticks')
      return
    }

    const questionTypeId = getQuestionTypeId()
    if (questionTypeId === 5) {
      console.warn('[scenarioAutoplay] шаг чата (question_type_id=5) не поддержан, stop')
      terminate('chat_not_supported')
      return
    }

    const questions = getGameQuestions()
    const currentStep = getStep()
    if (Array.isArray(questions) && questions.length > 0 && currentStep >= questions.length - 1) {
      onAutoplayStoppedLastStep?.()
      terminate('completed_last_step')
      return
    }

    const view = getActualView()
    if (!view?.content) {
      stallTicks += 1
      if (stallTicks > 40) terminate('empty_view')
      return
    }

    const content = view.content
    satisfyMinimalBlocking(content)

    if (isModalHintVisible()) {
      await closeHintModalAfterDelay()
      stallTicks = 0
      return
    }

    const sectionsBlock = getFirstContentBlock(content, 'ContentSections')
    const sectionsList = sectionsBlock?.componentData?.sectionsList
    if (Array.isArray(sectionsList)) {
      const idx = sectionsList.findIndex((s) => !s.isComplete)
      if (idx !== -1) {
        sectionsList[idx].isComplete = true
        const raw = sectionsList[idx].action
        const action = normalizeNavAction(raw)
        if (action) await doAction(action)
        stallTicks = 0
        return
      }
    }

    const answersBlock = getFirstContentBlock(content, 'ContentAnswers')
    const answersData = answersBlock?.componentData
    if (answersBlock && answersData && !answersData.isComplete) {
      const wantsHintPhase = !skipHintPhase && answersData.hints && Number(answersData.totalHints) >= 1
      const nextAction = pickAnswerSubmitAction(content)
      const submit = async () => {
        const base = nextAction ? { ...nextAction } : { name: 'next', checkQuestion: true }
        if (base.name === 'next' && base.checkQuestion !== false) {
          base.checkQuestion = true
        }
        await doAction(base)
      }

      let wrong = 0
      // Если после отправки нас увело на другой шаг, добивать подсказку нечем и незачем:
      // продолжать — значит вхолостую слать действия в уже покинутый шаг.
      const stepAtAnswer = getStep()
      while (running && wantsHintPhase && !isModalHintVisible() && wrong < maxWrongHintAttempts) {
        if (getStep() !== stepAtAnswer) break
        setWrongSelection(answersData)
        await nextTick(() => {})
        await submit()
        wrong += 1
        wrongHintSubmitsTotal += 1
        if (answersData.isComplete) break
        await sleep(120)
      }

      await closeHintModalAfterDelay()

      if (running && !answersData.isComplete && getStep() === stepAtAnswer) {
        setCorrectSelection(answersData)
        await nextTick(() => {})
        syncSingleAnswerSideEffects(answersData, chooseAction, doAction)
        const doAns = findDoAnswerActionInContent(content)
        if (doAns) await doAction(doAns)
        await submit()
      }
      stallTicks = 0
      return
    }

    const imagesAnswers = getFirstContentBlock(content, 'ContentImagesAnswers')
    if (imagesAnswers?.componentData?.answersData && !imagesAnswers.componentData.answersData.isComplete) {
      console.warn('[scenarioAutoplay] ContentImagesAnswers на шаге — автопроход остановлен')
      terminate('content_images_answers')
      return
    }

    const corridor = getFirstContentBlock(content, 'ContentCorridor')
    const corridorData = corridor?.componentData
    const doorClick = corridorData ? getNextCorridorDoorClick(corridorData) : null
    if (doorClick) {
      const doors = corridorData.doors
      if (corridorData.markCompletedDoors === true && doors[doorClick.index]) {
        doors[doorClick.index].isComplete = true
      }
      const action = normalizeNavAction(doorClick.door.action)
      if (action) {
        await nextTick(() => {})
        await doAction(action)
        stallTicks = 0
        return
      }
    }

    const nav = pickNavButtonFromContent(content)
    if (!nav) {
      stallTicks += 1
      if (stallTicks > 30) {
        console.warn('[scenarioAutoplay] нет кнопок навигации, stop')
        terminate('no_nav_buttons')
      }
      return
    }

    await doAction(nav.action)

    const sig = stepSignature()
    if (sig === lastSignature) {
      stallTicks += 1
      if (stallTicks > 60) {
        console.warn('[scenarioAutoplay] нет прогресса, stop')
        terminate('no_progress')
      }
    } else {
      lastSignature = sig
      stallTicks = 0
    }
  }

  const loop = async () => {
    if (!running) return
    try {
      await runOneTick()
    } catch (err) {
      console.warn('[scenarioAutoplay]', err)
      terminate('runtime_error', { detail: err?.message || String(err) })
      return
    }
    if (!running) return
    await scheduleAfter(loop, tickDelayMs)
  }

  const start = () => {
    if (running) return
    const questions = getGameQuestions()
    if (!Array.isArray(questions) || !questions.length || !getActualView()) {
      console.warn('[scenarioAutoplay] нет данных сценария')
      return
    }
    running = true
    tickIndex = 0
    stallTicks = 0
    wrongHintSubmitsTotal = 0
    lastSignature = stepSignature()
    onAutoplayStart?.()
    void loop()
  }

  return { start, stop, isRunning, abortUser }
}
