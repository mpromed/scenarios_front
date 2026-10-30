<template>
  <div>
    <div v-if="questSaveError" class="quest-save-error" role="status">
      Не удалось сохранить прохождение. Проверьте соединение.
      <button @click="persistQuest(questFinishRequested)">Повторить сохранение</button>
    </div>
    <ModalWarning
    v-if="showModalWarning"
    :text="modalWarningData.text"
    :color="modalWarningData.color"
    :image="modalWarningData.image"
    :buttons="modalWarningData.buttons"
    @action="doAction($event)"
  />
    <ModalHint
    v-if="modalHintVisible"
    :modalHintData="modalHintData"
    @closeModalHint="closeModalHint"
  />

    <Teleport to="body">
    <div
      v-if="showEmbedBootstrapOverlay"
      class="embed-bootstrap-overlay"
      role="status"
      aria-live="polite"
    >
      <div class="embed-bootstrap-card">
        <p class="embed-bootstrap-title">Ожидание платформы…</p>
        <p class="embed-bootstrap-text">
          Ждём JWT от examination_front (<code>postMessage</code>). Откройте сценарий из курса на платформе.
        </p>
        <p v-if="embedBootstrapError" class="embed-bootstrap-warn embed-bootstrap-error">
          {{ embedBootstrapError }}
        </p>
        <p v-else-if="embedBootstrapTimedOut" class="embed-bootstrap-warn">
          Долго нет ответа: проверьте родительскую вкладку и параметры <code>is_platform=true</code>, затем обновите страницу.
        </p>
      </div>
    </div>
    </Teleport>

    <Teleport to="body">
    <div
      v-if="showDevStepPicker"
      class="dev-step-picker-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Выбор шага для тестирования"
      @click.self="closeDevStepPicker"
    >
      <div class="dev-step-picker-dialog">
        <div class="dev-step-picker-header">
          <span class="dev-step-picker-title">Шаги (тест)</span>
          <button type="button" class="dev-step-picker-close" @click="closeDevStepPicker">×</button>
        </div>
        <p class="dev-step-picker-hint">Сочетание: удерживайте <kbd>Q</kbd> и <kbd>W</kbd>, затем <kbd>E</kbd> — список шагов. <kbd>Q</kbd>+<kbd>W</kbd>+<kbd>T</kbd> — старт/стоп автопрохода (с неверными ответами для хинтов). <kbd>Q</kbd>+<kbd>W</kbd>+<kbd>Y</kbd> — старт/стоп автопрохода с правильными ответами сразу. Из конструктора можно открыть ссылку с <code>?autoplay=1</code> — автопроход стартует сам. Закрыть окно: <kbd>Esc</kbd> или клик вне окна.</p>
        <ul class="dev-step-picker-list">
          <li
            v-for="(q, index) in (gameQuestions || [])"
            :key="q.internal_id ?? index"
            :class="{
              'dev-step-picker-item--current': index === step,
              'dev-step-picker-item--corridor': isDevStepCorridor(q)
            }"
          >
            <button
              type="button"
              class="dev-step-picker-item"
              @click="goToDevStep(q.internal_id)"
            >
              <span class="dev-step-picker-seq">{{ q.seq_no ?? index + 1 }}</span>
              <span class="dev-step-picker-name">{{ q.body?.name || 'Без названия' }}</span>
              <span class="dev-step-picker-meta">internal_id: {{ q.internal_id }}</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
    </Teleport>

  <Teleport to="body">
    <div
      v-if="showDevAutoplayTestResultModal"
      class="dev-step-picker-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Итог автопрохода для тестирования"
      @click.self="closeDevAutoplayTestResultModal"
    >
      <div class="dev-step-picker-dialog dev-autoplay-test-result-dialog">
        <div class="dev-step-picker-header">
          <span class="dev-step-picker-title">Автопроход завершён</span>
          <button type="button" class="dev-step-picker-close" @click="closeDevAutoplayTestResultModal">×</button>
        </div>
        <p class="dev-autoplay-test-result-hint">Режим только для комбинации <kbd>Q</kbd>+<kbd>W</kbd>+<kbd>T</kbd>. Обычное прохождение не затрагивается.</p>
        <dl class="dev-autoplay-test-result-dl">
          <dt>Summary (user/test/…/summary)</dt>
          <dd>
            {{ devAutoplaySummaryReport.attempted ? 'запрос отправлялся' : 'не отправлялся' }}
          </dd>
          <dt>Результат запроса</dt>
          <dd>
            <template v-if="!devAutoplaySummaryReport.attempted">— (нет вызова closeSession)</template>
            <template v-else-if="devAutoplaySummaryReport.ok">успешно</template>
            <template v-else>ошибка: {{ devAutoplaySummaryReport.error }}</template>
          </dd>
        </dl>
        <button type="button" class="dev-autoplay-test-result-btn" @click="closeDevAutoplayTestResultModal">
          Закрыть
        </button>
      </div>
    </div>
  </Teleport>

    <div
    v-if="actualView&&gameQuestions[step].question_type_id!==5"
    class="game-wrapper"
    :class="{ 'game-wrapper--corridor-fullscreen': isCorridorFullscreenLayout, 'game-wrapper--cprin-scroll': isCprinV5Scenario }"
    :style="gameWrapperStyle"
  >
    <div
      class="game-container"
      :class="{
        'game-container--corridor-fullscreen': isCorridorFullscreenLayout,
        'game-container--compact': isCompactLayout,
        'game-container--cprin-question': isCprinQuestionStep,
        'game-container--cprin-v5': isCprinV5Question,
        'cprin-v5-busy': isCprinV5Scenario && actionInFlight,
      }"
    >
      <div v-if="sourceReviewEnabled && sourceReviewVisible" class="source-review-badge" role="status">Режим проверки источников · Z+X+C — выключить</div>
      <div
        v-if="actualView.content"
        class="game-content"
        :class="{ 'game-content--corridor-fullscreen': isCorridorFullscreenLayout }"
      >
        <component
          v-for="content in actualView.content"
          :key="`${step}-${content.id}`"
            :is="componentId(content.componentName)"
            :testStyle="testStyle"
            :literatureParams="literatureParams"
              :sourceReviewEnabled="sourceReviewEnabled"
              :sourceReviewVisible="sourceReviewVisible"
            :componentData="content.componentData"
            @action="onUserAction($event)"
            @chooseAction="chooseAction($event)"
          />
        <!-- «Предыдущий вопрос» (ТЗ-дополнение-2, п.5) — в общем ряду кнопок под
             вариантами ответа. Классы штатные, чтобы кнопка выглядела как «Назад»
             и «Далее» на остальных шагах. -->
        <div v-if="isCprinV5Scenario" class="cprin-v5-status" role="status" aria-live="polite">{{ cprinActionStatus }}</div>
        <div v-if="cprinPrevQuestionId" class="content-buttons content-buttons--cprin-prev">
          <div class="content-buttons-item" @click="goPrevCprinQuestion">Предыдущий вопрос</div>
        </div>
      </div>
    </div>
  </div>



    <div v-if="actualView&&gameQuestions[step].question_type_id===5&&actualView.chatData" class="chat-wrapper">
      <chatMain
        :chatData="actualView.chatData"
        :testStyle="testStyle"
        @action="onUserAction($event)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent, computed, onMounted, onBeforeMount, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api, { apiClient, extractSessionIdFromTestResponse, setToken, setSession } from '@/api'
// import telegramService from '@/Services/telegramService'
import { sendStatistics, sendUserStatistics } from '@/Services/statistics';
import { gameQuestContext, saveGameQuest } from '@/Services/gameQuestBackend'
import { createScenarioAutoplayRunner } from '@/Services/scenarioAutoplay'
import { buildCprinDynamicHtml } from '@/Services/cprinDynamicList'
import { roundCprinScore } from '@/Services/cprinScore'
import { postCprinFeedback } from '@/Services/cprinFeedback'
import { createSourceReviewChord, isSourceReviewEnabled } from '@/Services/reviewSources.js'
import { createReviewNavigation } from '@/Services/reviewNavigation'
import gameDataJSON from '@/data/data.json'
import ModalWarning from '@/components/ModalWarning.vue'
import ModalHint from '@/components/ModalHint.vue'
import {useGlobalStore} from '@/stores/globalStore.js'
import chatMain from '@/components/chat/chatMain.vue'

const globalStore = useGlobalStore()

const route = useRoute()
const gameQuestions = ref()

const startDate = ref()

const timerInterval = ref()
const totalSeconds = ref(0)
const blockSeconds = ref(0)
const blockTime = ref()
const totalTime = ref()

const testData = ref()
const sourceReviewVisible = ref(false)
const sourceReviewEnabled = computed(() => isSourceReviewEnabled(testData.value?.data?.data))
const sourceReviewTargets = [window]
try { if (window.parent !== window && window.parent.location.origin === window.location.origin) sourceReviewTargets.push(window.parent) } catch {}
const sourceReviewChord = createSourceReviewChord({
  enabled: () => sourceReviewEnabled.value,
  toggle: () => { sourceReviewVisible.value = !sourceReviewVisible.value },
  targets: sourceReviewTargets,
})
watch(() => testData.value?.data?.data?.id, () => { sourceReviewVisible.value = false; sourceReviewChord.reset() })
watch(sourceReviewEnabled, () => { sourceReviewVisible.value = false; sourceReviewChord.reset() })
onMounted(() => sourceReviewChord.start())
onBeforeUnmount(() => sourceReviewChord.stop())

const isPlatform = ref(false)
const isGame = ref(true)
/** Ожидание JWT платформы (оверлей / таймаут). */
const embedBootstrapTimedOut = ref(false)
const embedBootstrapError = ref('')
let embedBootstrapTimerId = null
const numberTry = ref(1)
const actionInFlight = ref(false)
const reviewBootReady = ref(false)
// Счётчики верных/неверных живут в globalStore и выводятся из реестра отвеченных
// вопросов. Локальных копий больше нет: раньше их было две, и в payload уходила
// одна, а на экране показывалась другая.
// isHint тоже больше не общий: подсказка — свойство конкретной попытки конкретного
// вопроса, а общий флаг протекал между вопросами (ветка moveToStep его не сбрасывала).
const modalHintVisible = ref(false)
const modalHintData = ref({})
const answerBeforeHint = ref()

const contentFeedback = ref()
const literatureParams = ref()

const user = ref({})
const authData = ref({})

const step = ref(0)
const userStep = ref(0)
const actualView = ref()
const questSaveError = ref(false)
const questContext = computed(() => gameQuestContext(route.query, route.params.id))
let questSaved = false, questFinished = false, questFinishRequested = false, questSaving = null, questRetry
async function persistQuest(finish = false) {
  if (!questContext.value) return
  questFinishRequested = questFinishRequested || finish
  if (questFinished || (questSaved && !questFinishRequested)) return
  if (questSaving) { await questSaving; if (questFinishRequested && !questFinished && !questSaveError.value) return persistQuest(true); return }
  const current = gameQuestions.value?.[step.value]
  if (step.value !== gameQuestions.value?.length - 1 || Number(current?.internal_id) !== questContext.value.finalStepId) return
  clearTimeout(questRetry)
  const phase = questFinishRequested ? 'finish' : 'final-step'
  questSaving = (async () => {
    try {
      await saveGameQuest(questContext.value, phase, current.internal_id)
      questSaved = true; questFinished = phase === 'finish'; questSaveError.value = false
    } catch {
      questSaveError.value = true
      questRetry = setTimeout(() => { void persistQuest(questFinishRequested) }, 5000)
    }
  })()
  try { await questSaving } finally { questSaving = null }
}
watch(() => actualView.value, () => { void persistQuest() }, { flush: 'post' })
onBeforeUnmount(() => clearTimeout(questRetry))

const testStyle = ref({
  "backgroundImage": "https://ec888558-9aef-47ea-b714-138f4c46d9f3.selstorage.ru/files/style10/bg_office_small.jpg",
  "windowBorderColor": "#FFFFFF",
  "windowBackgroundColor": "#FFFFFF",
  "titleColor": "#0F3A62",
  "subtitleColor": "#0F3A62",
  "textColor": "#000000",
  "buttonColor": "#00C0E7",
  "buttonColorHover": "#00C0E7",
  "borderButtonColor": "#00C0E7",
  "borderButtonColorHover": "#00C0E7",
  "buttonTextColor": "#FFFFFF",
  "buttonTextColorHover": "#FFFFFF"
})

const answerAction = ref()
const stepHistory  = ref([])
const answerIndex = ref(1)

/** Только режим автопрохода Q+W+T: отчёт о вызове user/test/.../summary (closeSession) */
const devAutoplaySummaryReport = ref({
  attempted: false,
  ok: null,
  error: null
})
const showDevAutoplayTestResultModal = ref(false)

const resetDevAutoplaySummaryReport = () => {
  devAutoplaySummaryReport.value = { attempted: false, ok: null, error: null }
}

const closeDevAutoplayTestResultModal = () => {
  showDevAutoplayTestResultModal.value = false
}

const stepBackgroundImageUrl = computed(() => {
  const bg = actualView.value?.stepBackgroundImage
  if (!bg) return ''
  if (typeof bg === 'string') return bg.trim()
  if (typeof bg === 'object' && typeof bg.imageURL === 'string') return bg.imageURL.trim()
  return ''
})

const toCssBackgroundUrl = (rawUrl) => {
  if (!rawUrl) return ''
  const safeUrl = encodeURI(String(rawUrl)).replace(/"/g, '\\"')
  return `url("${safeUrl}")`
}

const urlBackgroundImage = computed(() => {
  const stepBg = stepBackgroundImageUrl.value
  if (stepBg) return toCssBackgroundUrl(stepBg)
  return toCssBackgroundUrl(testStyle.value.backgroundImage)
})

const stepBackgroundImageOpacity = computed(() => {
  const rawOpacity = Number(actualView.value?.stepBackgroundImageOpacity)
  if (!Number.isFinite(rawOpacity)) return 0
  return Math.max(0, Math.min(100, Math.round(rawOpacity)))
})

const gameWrapperStyle = computed(() => {
  const stepBg = stepBackgroundImageUrl.value
  const fallbackBg = urlBackgroundImage.value
  if (!stepBg) {
    return {
      backgroundColor: '#ffffff',
      backgroundImage: fallbackBg
    }
  }
  // 0% = фон непрозрачный (картинка полностью видна), 100% = фон полностью прозрачный.
  const overlayOpacity = stepBackgroundImageOpacity.value / 100
  const overlay = `linear-gradient(rgba(255,255,255,${overlayOpacity}), rgba(255,255,255,${overlayOpacity}))`
  return {
    backgroundColor: '#ffffff',
    backgroundImage: `${overlay}, ${toCssBackgroundUrl(stepBg)}`
  }
})

/**
 * Карточка по высоте содержимого вместо min-height: 50% экрана.
 *
 * На окнах результата ЦПРИН текст короткий (два-три абзаца), и под кнопками
 * оставалась пустая половина окна. Включаем ТОЛЬКО внутри прохождения ЦПРИН
 * (globalStore.cprinScoreBranch выставляется первым же отвеченным вопросом с баллами)
 * и только на шагах без «тяжёлых» блоков. Другие сценарии этот флаг не получают
 * никогда — их вёрстка не меняется.
 */
const COMPACT_EXCLUDED_COMPONENTS = [
  'ContentImages',
  'ContentImagesAndText',
  'ContentAnswers',
  'ContentSections',
  'ContentCorridor',
  'ContentLabReport',
]
const isCompactLayout = computed(() => {
  if (!globalStore.cprinScoreBranch) return false
  const names = new Set((actualView.value?.content || []).map((c) => c?.componentName))
  return !COMPACT_EXCLUDED_COMPONENTS.some((name) => names.has(name))
})

/**
 * «Предыдущий вопрос» (ТЗ-дополнение-2, п.5): кнопка над карточкой вопроса ЦПРИН,
 * возвращает на предыдущий шаг, чтобы родитель мог изменить ответ. Появляется только
 * когда у ContentAnswers задан prevQuestionInternalId — остальные сценарии её не видят.
 */
const cprinPrevQuestionId = computed(() => {
  const answers = (actualView.value?.content || []).find((c) => c?.componentName === 'ContentAnswers')
  const id = Number(answers?.componentData?.prevQuestionInternalId)
  return answers?.componentData?.scoreBranch && id > 0 ? id : 0
})

/**
 * Шаг-вопрос ЦПРИН (есть возврат на предыдущий). Нужен, чтобы поджать вертикаль:
 * заголовок + картинка + текст + 5 вариантов + кнопка возврата не помещались на
 * ноутбучных экранах, и кнопка уезжала под срез карточки.
 */
const isCprinQuestionStep = computed(() => cprinPrevQuestionId.value > 0)
const isCprinV5Question = computed(() => (actualView.value?.content || []).some(c => c.componentName === 'ContentAnswers' && c.componentData?.cprinVersion === 5))
const isCprinV5Scenario = computed(() => (gameQuestions.value || []).some(q => (q.body?.content || []).some(c => c.componentName === 'ContentAnswers' && c.componentData?.cprinVersion === 5)))
const cprinActionStatus = ref('')

const goPrevCprinQuestion = () => {
  if (!cprinPrevQuestionId.value) return
  const action = { name: 'moveToStep', internalId: cprinPrevQuestionId.value, checkQuestion: false }
  if (isCprinV5Scenario.value) onUserAction(action)
  else doAction(action)
}

/** Шаг с коридором: без «окна» game-container, картинка на весь экран (остальные блоки шага — сверху/снизу) */
const isCorridorFullscreenLayout = computed(() => {
  const content = actualView.value?.content
  if (!Array.isArray(content) || !content.length) return false
  return content.some((item) => item?.componentName === 'ContentCorridor')
})

/**
 * Аддитивная числовая шкала баллов (ЦПРИН и т.п.): работает только если у вопроса задан
 * componentData.scoreBranch — для всех остальных сценариев это no-op.
 * При смене scoreBranch (переход в другую возрастную ветку) сумма сама обнуляется.
 */
const applyCprinScore = (componentData) => {
  const branch = componentData?.scoreBranch
  if (!branch) return
  const selected = componentData.answersList?.find((a) => a.isChecked)
  if (!selected || typeof selected.score !== 'number') return

  if (globalStore.cprinScoreBranch !== branch) {
    globalStore.cprinScore = 0
    globalStore.cprinScoreBranch = branch
    globalStore.cprinAnswerScores = {}
    globalStore.cprinWeightedScores = {}
    feedbackSentForStep.value = null
  }
  const weight = Number(componentData.scoreWeight) || 1
  const questionNo = Number(componentData.scoreQuestionNo)
  if (questionNo > 0) {
    // Сырой балл — для «сложной формы» рекомендаций (ТЗ-3, п.2), взвешенный — для суммы.
    globalStore.cprinAnswerScores = { ...globalStore.cprinAnswerScores, [questionNo]: selected.score }
    globalStore.cprinWeightedScores = { ...globalStore.cprinWeightedScores, [questionNo]: selected.score * weight }
    // Сумма ПЕРЕСЧИТЫВАЕТСЯ по ответам, а не накапливается: родитель может вернуться
    // кнопкой «Предыдущий вопрос» (ТЗ-2, п.5) и изменить ответ — старый вклад вопроса
    // при этом просто замещается, двойного счёта не возникает.
    globalStore.cprinScore = Object.values(globalStore.cprinWeightedScores).reduce((a, b) => a + b, 0)
  } else {
    // Страховка для шага без номера вопроса (не должно случаться на ЦПРИН).
    globalStore.cprinScore += selected.score * weight
  }
}

/**
 * «Сложная форма» рекомендаций (ТЗ-дополнение-3, п.2): на шаге с cprinDynamicList
 * показываем только те пункты, по чьим вопросам родитель набрал <= maxScore.
 * Пункт alwaysItem показывается всегда. Для сценариев без cprinDynamicList — no-op.
 */
const applyCprinDynamicList = (componentData) => {
  const cfg = componentData?.cprinDynamicList
  if (!cfg) return
  // Базовый текст запоминаем один раз: шаг можно открыть повторно (кнопкой «Назад»),
  // и без этого список дописывался бы к уже дописанному.
  if (componentData.cprinDynamicBaseText == null) componentData.cprinDynamicBaseText = componentData.text || ''
  componentData.text =
    componentData.cprinDynamicBaseText + buildCprinDynamicHtml(cfg, globalStore.cprinAnswerScores)
}

// Пересобираем «сложную форму» при каждом показе шага: actualView меняется во многих
// местах (переход по кнопке, по клику ответа, восстановление шага), и вешать вызов
// на каждое из них легко забыть.
watch(
  actualView,
  (view) => {
    for (const block of view?.content || []) applyCprinDynamicList(block?.componentData)
  },
  { immediate: true, deep: false }
)

/**
 * Записать результат вопроса в статистику.
 *
 * Все решающие значения приходят аргументами — снимками, снятыми ДО await'ов
 * в checkQuestion. Раньше функция читала общие ref'ы numberTry и isHint уже после
 * модалки и сетевого запроса, и повторный клик по «Проверить» успевал поднять
 * numberTry с 1 до 2 — ответ терялся и не попадал ни в числитель, ни в знаменатель.
 *
 * Правило: засчитывается только первая попытка. Подсказка, показанная до неё,
 * делает ответ неверным, но вопрос остаётся в знаменателе.
 */
const countAnswers = ({ questionKey, isRight, hintUsed, tryNo }) => {
  if (isRight) {
    answerIndex.value++
  }

  if (tryNo !== 1) return
  globalStore.registerAnswer(questionKey, { isRight, hintUsed })
}


/**
 * Блок картинок сразу перед лабораторным/инструментальным бланком переносим внутрь ContentLabReport (один визуальный документ).
 */
function mergeContentImagesIntoLabReportContent(content) {
  if (!Array.isArray(content)) return
  let i = 0
  while (i < content.length - 1) {
    const prev = content[i]
    const next = content[i + 1]
    if (
      prev?.componentName === 'ContentImages' &&
      next?.componentName === 'ContentLabReport' &&
      Array.isArray(prev.componentData?.imagesList) &&
      prev.componentData.imagesList.length > 0
    ) {
      if (!next.componentData || typeof next.componentData !== 'object') {
        next.componentData = {}
      }
      next.componentData.imagesList = [...prev.componentData.imagesList]
      next.componentData.reportImagesClickEnlarge = prev.componentData.clickEnlarge === true
      next.componentData.reportImagesWidthPercent = prev.componentData.imagesWidthPercent
      next.componentData.reportImagesWidthPercentSmall = prev.componentData.imagesWidthPercentSmall
      next.componentData.reportImagesWidthPercentMobile = prev.componentData.imagesWidthPercentMobile
      content.splice(i, 1)
    } else {
      i += 1
    }
  }
}

function mergeContentImagesIntoLabReportForAllQuestions(questions) {
  if (!Array.isArray(questions)) return
  for (const question of questions) {
    if (question?.body?.content) {
      mergeContentImagesIntoLabReportContent(question.body.content)
    }
  }
}

/** Честная перетасовка (Фишер — Йетс). sort(() => Math.random() - 0.5) даёт
 *  неравномерный результат: часть вопросов выпадала бы заметно чаще других. */
function shuffleInPlace(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = list[i]
    list[i] = list[j]
    list[j] = tmp
  }
}

/**
 * Выборка вопросов по диапазонам из конструктора: в каждом диапазоне оставляем
 * случайные N вопросов, остальные убираем. Вопросы уже отсортированы по seq_no,
 * поэтому startRange/endRange — это позиции в списке, считая с единицы.
 */
function applyRandomQuestions() {
  const config = testData.value.data.data.body?.randomQuestions
  if (!config?.enableRandomQuestions || !Array.isArray(config.rangeList)) return

  const questions = testData.value.data.data.questions

  // По убыванию начала: вырезание ближе к концу не сдвигает позиции диапазонов,
  // идущих раньше. Прежний компаратор сравнивал начало одного диапазона с концом
  // другого и при двух и более диапазонах резал не те вопросы.
  // Копия — чтобы не переупорядочивать настройку самого теста.
  const ranges = [...config.rangeList].sort(
    (a, b) => Number(b.startRange) - Number(a.startRange)
  )

  for (const range of ranges) {
    const start = Number(range.startRange)
    const end = Number(range.endRange)
    const amount = Number(range.randomQuestionsAmout)

    // Битый диапазон пропускаем целиком: лучше показать тест как есть, чем вырезать наугад.
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) continue
    const from = start - 1
    if (from < 0 || from >= questions.length) continue

    const picked = questions.splice(from, end - start + 1)
    shuffleInPlace(picked)
    // Количество больше диапазона (или не задано) — оставляем диапазон целиком.
    if (Number.isFinite(amount) && amount > 0 && amount < picked.length) {
      picked.length = amount
    }
    questions.splice(from, 0, ...picked)
  }

  gameQuestions.value = questions
}

function sortQuestionsAndSetup() {
  // Состояние ЦПРИН-шкалы обнуляем при загрузке ЛЮБОГО сценария. Иначе после
  // прохождения чек-листа признак оставался в памяти, и следующий открытый в той же
  // сессии тест получал и компактную вёрстку, и отправку отзыва «за ЦПРИН».
  globalStore.cprinScore = 0
  globalStore.cprinScoreBranch = null
  globalStore.cprinScoreMax = 0
  globalStore.cprinAnswerScores = {}
  // Статистику ответов обнуляем здесь же. Функция вызывается из startSession при
  // каждой загрузке сценария, включая «Пройти заново» в той же вкладке — раньше
  // счётчики там не сбрасывались, и во вторую сессию уходила сумма двух прохождений.
  globalStore.resetAnswers()

  gameQuestions.value = testData.value.data.data.questions.sort((a, b) => a.seq_no - b.seq_no)
 
  if (typeof calculateContentAnswers === 'function') {
    calculateContentAnswers()
  }

  applyRandomQuestions()

  mergeContentImagesIntoLabReportForAllQuestions(gameQuestions.value)
  
  actualView.value = gameQuestions.value[step.value].body

  // Оформление (стили + список литературы) отделено от сборки сценария намеренно.
  // У теста без доп. параметров body приходит с бэка как null, и обращение к
  // body.literatureParameters роняло sortQuestionsAndSetup, а с ним и startSession:
  // не уходил стартовый ответ с startDate, не гасился оверлей ожидания платформы.
  // Сессия держалась только на запасном ensurePlatformSessionId() при первом ответе.
  try {
    applyTestPresentation()
  } catch (e) {
    console.warn(SESSION_LOG, 'sortQuestionsAndSetup:presentation_failed', {
      message: e?.message,
    })
  }
}

function applyTestPresentation() {
  const data = testData.value?.data?.data

  if (data?.global_style) {
    for (const key of Object.keys(data.global_style)) {
      if (data.global_style[key]) {
        testStyle.value[key] = data.global_style[key]
      }
    }
  }

  const literature = data?.body?.literatureParameters
  if (literature && literature.showLiteratureReferences) {
    literatureParams.value = literature
  }
}

const SESSION_LOG = '[ScenarioSession]'

function logSession(stage, details = {}) {
  console.info(SESSION_LOG, stage, {
    testId: route.params?.id,
    is_platform: route.query?.is_platform,
    is_game: route.query?.is_game,
    ...details,
  })
}

function isPlatformQueryEnabled() {
  const raw = route.query?.is_platform
  if (raw == null) return false
  const s = String(Array.isArray(raw) ? raw[0] : raw).trim().toLowerCase()
  return s === 'true' || s === '1' || s === 'yes' || s === 'y'
}

/** Полный контекст курса в query — без этого сервер не отдаёт тест через user/course/... */
function hasCompleteCourseContextQuery() {
  const qg = route.query.group_id
  const qc = route.query.course_id
  // division_id может быть пустым (пользователь без подразделения) — это нормально,
  // бэкенд принимает пустой division_id как null.
  return !(qg == null || qg === '' || qc == null || qc === '')
}

/**
 * Режим «как платформа»: явный is_platform ИЛИ ссылка с контекстом курса (iframe платформы).
 * Иначе плеер дергает GET test/:id (часто 404 для тестов, доступных только внутри курса).
 */
function isPlatformLikeRoute() {
  return false
}

/** Ждём postMessage с JWT только в режиме платформы (examination_front iframe). */
function needsWaitForParentBootstrap() {
  return isPlatformLikeRoute()
}

/**
 * Превью из конструктора: новая вкладка (window.opener) или iframe без query платформы.
 * На части стендов GET test/:id без Bearer → 404; ждём JWT из конструктора по postMessage.
 */
function isLikelyConstructorPreviewShell() {
  if (isGame.value) return false
  if (isPlatformLikeRoute()) return false
  // An explicitly public game also runs inside QA embeds without a course JWT.
  // Keep the constructor handshake for embeds that did not request public mode.
  const publicMode = String(route.query.is_game ?? '').trim().toLowerCase()
  if (['true', '1', 'yes', 'y'].includes(publicMode)) return false
  try {
    if (typeof window === 'undefined') return false
    if (window.opener && window.opener !== window) return true
    if (window.self !== window.top) return true
  } catch {
    return false
  }
  return false
}

function needsWaitForConstructorPreviewToken() {
  return (
    isLikelyConstructorPreviewShell() &&
    !apiClient.defaults.headers.common?.Authorization
  )
}

function needsWaitForAnyEmbedBootstrap() {
  return needsWaitForParentBootstrap() || needsWaitForConstructorPreviewToken()
}

/** Раскодировать parentOrigin из query для старых ссылок (редко). */
function decodeRouteParentOrigin() {
  const po = route.query.parentOrigin
  if (po == null || po === '') return '*'
  let s = String(Array.isArray(po) ? po[0] : po).trim()
  for (let i = 0; i < 6; i++) {
    try {
      const next = decodeURIComponent(s)
      if (next === s) break
      s = next
    } catch {
      break
    }
  }
  const out = s.trim()
  if (!out || out === 'null' || out === 'undefined') return '*'
  return out
}

function clearEmbedBootstrapTimer() {
  if (embedBootstrapTimerId != null) {
    clearTimeout(embedBootstrapTimerId)
    embedBootstrapTimerId = null
  }
  embedBootstrapTimedOut.value = false
}

function startEmbedBootstrapTimerWhenWaiting() {
  clearEmbedBootstrapTimer()
  embedBootstrapTimerId = window.setTimeout(() => {
    embedBootstrapTimedOut.value = true
    embedBootstrapTimerId = null
  }, 14000)
}

/** Полноэкранный оверлей только для платформы (examination). Превью конструктора — без блокирующего экрана. */
const showEmbedBootstrapOverlay = computed(() => {
  if (!needsWaitForParentBootstrap()) return false
  if (testData.value) return false
  return true
})

function burstRequestScenarioPlayerTokenFromParent() {
  if (typeof window === 'undefined') return
  if (isPlatformLikeRoute()) return
  if (apiClient.defaults.headers.common?.Authorization) return
  const send = () => {
    const msg = { type: 'REQUEST_SCENARIO_PLAYER_TOKEN' }
    try {
      if (window.opener && window.opener !== window) void 0
    } catch {
      /* noop */
    }
    try {
      if (window.parent && window.parent !== window) void 0
    } catch {
      /* noop */
    }
  }
  ;[0, 30, 100, 250, 600].forEach((ms) => window.setTimeout(send, ms))
}

/** Сообщаем родительскому фрейму, что наш postMessage-listener уже зарегистрирован.
 *  Родитель в ответ повторно пришлёт JWT — это устраняет гонку iframe.onload vs onBeforeMount. */
function notifyParentReady() {
  if (typeof window === 'undefined') return
  const msg = { type: 'SCENARIO_PLAYER_READY' }
  const hasParent = !!(window.parent && window.parent !== window)
  const hasOpener = !!(window.opener && window.opener !== window)
  console.info(SESSION_LOG, 'notifyParentReady:called', {
    hasParent,
    hasOpener,
    href: window.location?.href,
    isPlatform: isPlatformLikeRoute(),
  })
  try {
    if (hasParent) void 0
  } catch (e) { console.warn(SESSION_LOG, 'notifyParentReady:parent_postMessage_failed', String(e)) }
  try {
    if (hasOpener) void 0
  } catch (e) { console.warn(SESSION_LOG, 'notifyParentReady:opener_postMessage_failed', String(e)) }
}

function maskSessionId(sid) {
  const s = String(sid ?? '')
  if (!s) return '(empty)'
  if (import.meta.env.DEV) return s
  return s.length <= 8 ? `${s.slice(0, 4)}…` : `${s.slice(0, 6)}…(len=${s.length})`
}

/**
 * Загрузка теста и выставление session-id в apiClient (иначе POST user/answers и user/test/…/summary → 101 wrong or empty session).
 * Раньше window.onmessage вешался внутри getTestData (onMounted) — токен от родителя по iframe.onload мог прийти раньше и теряться.
 */
const startSession = async (fromPlatformCourse) => {
  console.log('startSession', fromPlatformCourse)
  const authHdr = apiClient.defaults.headers.common?.Authorization
  const loadMode = fromPlatformCourse
    ? 'getUserCourseTest'
    : isGame.value
      ? 'getTest(isGame)'
      : !isPlatformLikeRoute()
        ? 'getTest(non-platform)'
        : authHdr && hasCompleteCourseContextQuery()
          ? 'getUserCourseTest(platform+course-query)'
          : authHdr
            ? 'getUserTest(platform)'
            : 'getTest(platform-public)'
  logSession('startSession:begin', {
    fromPlatformCourse,
    loadMode,
    group_id: route.query?.group_id,
    course_id: route.query?.course_id,
    division_id: route.query?.division_id,
  })
  try {
    if (fromPlatformCourse) {
      const qg = route.query.group_id
      const qd = route.query.division_id
      const qc = route.query.course_id
      if (qg == null || qg === '' || qc == null || qc === '') {
        const err = new Error(
          'platform_query_missing: нужны query group_id и course_id — иначе сессия курса не создаётся'
        )
        console.error(SESSION_LOG, err.message, { qg, qd, qc })
        throw err
      }
      // В платформенном режиме token должен прийти из родителя (postMessage).
      // Если его ещё нет, НЕ делаем запрос user/course/.../test/... (он уйдёт 401).
      if (!apiClient.defaults.headers.common?.Authorization) {
        const err = new Error('platform_token_missing: ждём token от родителя; startSession(true) без Bearer не запускаем')
        console.warn(SESSION_LOG, err.message, { qg, qd, qc })
        throw err
      }
      testData.value = await api.getUserCourseTest(
        route.query.group_id,
        route.query.division_id,
        route.query.course_id,
        route.params.id
      )
    } else if (!isGame.value) {
      if (!isPlatformLikeRoute()) {
        /** Конструктор и любые ссылки без платформы — GET test/:id, не user/test/:id (403 на tech2). */
        testData.value = await api.getTest(route.params.id)
      } else if (authHdr && hasCompleteCourseContextQuery()) {
        testData.value = await api.getUserCourseTest(
          route.query.group_id,
          route.query.division_id,
          route.query.course_id,
          route.params.id
        )
      } else if (authHdr) {
        testData.value = await api.getUserTest(route.params.id)
      } else {
        testData.value = await api.getTest(route.params.id)
      }
    } else if (isGame.value) {
      testData.value = await api.getTest(route.params.id)
    }

    sortQuestionsAndSetup()

    document.title = testData.value.data.data.name

    const sid = extractSessionIdFromTestResponse(testData.value)
    if (sid) {
      setSession(sid)
      logSession('startSession:session_id_set', {
        loadMode,
        testName: testData.value?.data?.data?.name,
        sessionId: maskSessionId(sid),
        questionsCount: Array.isArray(testData.value?.data?.data?.questions)
          ? testData.value.data.data.questions.length
          : null,
      })
    } else {
      console.error(SESSION_LOG, 'startSession:no_session_id', {
        loadMode,
        testName: testData.value?.data?.data?.name,
      })
    }

    if (fromPlatformCourse && !sid) {
      const err = new Error('platform_session_missing: GET user/course/.../test не вернул session_id — POST user/answers даст 101')
      console.error(SESSION_LOG, err.message)
      throw err
    }

    startDate.value = new Date()
    await sendingAnswer({
      startDate: formatDate(startDate.value),
    })
    localStorage.setItem('startDate', startDate.value)
    logSession('startSession:done', {
      loadMode,
      startDateSent: true,
    })
  } catch (error) {
    console.error(SESSION_LOG, 'startSession:error', {
      loadMode,
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
    })
    throw error
  }
}

const platformSessionBootInFlight = ref(false)

const onParentWindowMessage = async (event) => {
  if (!event?.data || event.data.type !== 'token') return
  const token = event.data.token
  if (!token) {
    console.warn(SESSION_LOG, 'postMessage:token_empty', { origin: event.origin })
    return
  }
  const acceptConstructorPreview = isLikelyConstructorPreviewShell()
  if (!isPlatformLikeRoute() && !acceptConstructorPreview) {
    console.warn(SESSION_LOG, 'postMessage:ignored_no_embed_context', {
      origin: event.origin,
      hasToken: true,
      is_platform: route.query?.is_platform,
    })
    return
  }
  const existingSid = extractSessionIdFromTestResponse(testData.value)
  if (existingSid) {
    console.info(SESSION_LOG, 'postMessage:skip_already_have_session', {
      origin: event.origin,
      sessionId: maskSessionId(existingSid),
    })
    return
  }
  if (platformSessionBootInFlight.value) {
    console.info(SESSION_LOG, 'postMessage:skip_bootstrap_in_flight', { origin: event.origin })
    return
  }
  logSession('postMessage:token_received', {
    origin: event.origin,
    tokenLen: String(token).length,
  })
  platformSessionBootInFlight.value = true
  try {
    await setToken(token)
    if (hasCompleteCourseContextQuery()) {
      isPlatform.value = true
      await startSession(true)
    } else {
      await startSession(false)
    }
    clearEmbedBootstrapTimer()
    logSession('postMessage:bootstrap_ok', { origin: event.origin })
  } catch (e) {
    const status = e?.response?.status
    const msg = e?.message || 'неизвестная ошибка'
    embedBootstrapError.value = status ? `Ошибка ${status}: ${msg}` : msg
    console.error(SESSION_LOG, 'postMessage:bootstrap_failed', {
      origin: event.origin,
      message: msg,
      status,
      data: e?.response?.data,
    })
  } finally {
    platformSessionBootInFlight.value = false
  }
}



//Загрузка с бэка
const getTestData = async (iSstartAgain) => {
  reviewBootReady.value = false
  logSession('getTestData:begin', { iSstartAgain: Boolean(iSstartAgain) })
  try {
    if (route.query.is_game === 'true') {
      isGame.value = true
    }

    const platformEnabled = isPlatformLikeRoute()
    const waitBootstrap = needsWaitForAnyEmbedBootstrap()

    if (route.query?.is_platform != null && !isPlatformQueryEnabled()) {
      console.warn(SESSION_LOG, 'getTestData:is_platform_not_recognized', {
        raw: route.query.is_platform,
        hint:
          'Ожидаем is_platform=true (или 1). Если есть group_id, division_id, course_id — режим курса всё равно включится.',
      })
    }

    if (platformEnabled) {
      isPlatform.value = true
    }

    const bootstrapImmediate =
      Boolean(iSstartAgain && apiClient.defaults.headers.common?.Authorization)

    if (waitBootstrap) {
      if (!bootstrapImmediate) {
        startEmbedBootstrapTimerWhenWaiting()
      }
      if (iSstartAgain && apiClient.defaults.headers.common?.Authorization) {
        logSession('getTestData:bootstrap_startAgain_with_token', {})
        if (hasCompleteCourseContextQuery()) {
          await startSession(true)
        } else {
          await startSession(false)
        }
      } else if (iSstartAgain && !apiClient.defaults.headers.common?.Authorization) {
        logSession('getTestData:bootstrap_startAgain_wait_token', {})
      } else if (!iSstartAgain) {
        logSession('getTestData:embed_wait_token_postMessage', {
          platform: needsWaitForParentBootstrap(),
          constructor_preview: needsWaitForConstructorPreviewToken(),
        })
      }
    } else {
      logSession('getTestData:immediate_startSession_no_bootstrap', {})
      if (!testData.value) {
        await startSession(false)
      }
    }
    logSession('getTestData:end_ok', {})
  } catch (error) {
    console.error(SESSION_LOG, 'getTestData:error', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
    })
  } finally {
    reviewBootReady.value = true
  }
}


const calculateContentAnswers = () => {
      globalStore.contentAnswersCount = gameQuestions.value.reduce((count, item) => {
        const hasContentAnswers = item.body.content?.some(
          (contentItem) => contentItem.componentName === 'ContentAnswers'
        );
        return count + (hasContentAnswers ? 1 : 0);
      }, 0);
    };

/** Бэкенд ждёт question_id; в части тестов в JSON только internal_id — иначе POST user/answers → 400 */
/**
 * Ключ вопроса для статистики: идентификатор шага + индекс блока на нём.
 * Индекс нужен потому, что на одном шаге теоретически бывает несколько блоков
 * с вопросами, и считать их одним вопросом нельзя.
 */
function resolveQuestionStatsKey(blockIndex) {
  const question = gameQuestions.value?.[step.value]
  const id = resolveQuestionIdForApi(question) ?? `step-${step.value}`
  return `${id}:${blockIndex}`
}

function resolveQuestionIdForApi(question) {
  if (!question || typeof question !== 'object') return null
  return (
    question.id ??
    question.question_id ??
    question.questionId ??
    question.body?.id ??
    question.body?.question_id ??
    question.body?.questionId ??
    question.internal_id ??
    question.internalId ??
    null
  )
}

const ensurePlatformSessionInFlight = ref(null)

async function ensurePlatformSessionId(reason = '') {
  // Только для платформенного режима (user/answers).
  if (!isPlatformLikeRoute()) return null

  const existingHeaderSid = apiClient.defaults.headers.common?.['session-id']
  if (existingHeaderSid) return String(existingHeaderSid)

  const fromTestData = extractSessionIdFromTestResponse(testData.value)
  if (fromTestData) {
    setSession(fromTestData)
    logSession('ensurePlatformSessionId:from_testData', {
      reason,
      sessionId: maskSessionId(fromTestData),
    })
    return fromTestData
  }

  // Без session-id мы НЕ делаем дополнительных запросов в бэкенд (иначе получим 401 без токена).
  // Ожидаем, что сессия будет получена через startSession(true) после postMessage токена от родителя.
  console.warn(SESSION_LOG, 'ensurePlatformSessionId:missing_session_waiting_parent_bootstrap', { reason })
  return null
}

async function sendingAnswer (data) {
  // Anonymous CPRIN is a local screening questionnaire, not a learner course.
  // The legacy anonymous /answers endpoint returns 500 and delays every click.
  // Keep course statistics and the dedicated feedback service unchanged.
  if (isCprinV5Scenario.value && String(route.query.is_game) === 'true' && !isPlatformLikeRoute()) return
  // if(isGame.value) return
  const qid = resolveQuestionIdForApi(gameQuestions.value?.[step.value])
  // Платформенный режим определяем по query, а не по isPlatform.value,
  // чтобы не уйти в POST /answers из‑за рассинхронизации внутренних флагов.
  if (isPlatformLikeRoute()) {
    // Гарантия: user/answers отправляем только при наличии session-id.
    const sid = await ensurePlatformSessionId('sendingAnswer')
    if (!sid) {
      console.error(SESSION_LOG, 'sendingAnswer:skip_no_session_id', {
        qid,
        testId: route.params?.id,
        hasAuthorization: Boolean(apiClient.defaults.headers.common?.Authorization),
        sessionFromTestData: extractSessionIdFromTestResponse(testData.value),
        defaultSessionHeader: apiClient.defaults.headers.common?.['session-id'] || apiClient.defaults.headers.common?.['Session-Id'],
      })
      return
    }
    const testIdFromPayload = testData.value?.data?.data?.id ?? route.params.id
    await sendUserStatistics(qid, testIdFromPayload, route.query.course_id, data)
  } else {
    await sendStatistics(qid, route.params.id, data)
  }
}

const updateTimer = () => {
  totalSeconds.value++
  blockSeconds.value++
  const hours = Math.floor(totalSeconds.value / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((totalSeconds.value % 3600) / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds.value % 60).toString().padStart(2, '0');
  totalTime.value = `${hours}:${minutes}:${seconds}`;

  const bHours = Math.floor(blockSeconds.value / 3600).toString().padStart(2, '0');
  const bMinutes = Math.floor((blockSeconds.value % 3600) / 60).toString().padStart(2, '0');
  const bSeconds = (blockSeconds.value % 60).toString().padStart(2, '0');

  blockTime.value = `${bHours}:${bMinutes}:${bSeconds}`;
}

const startTimer = () => {
  if(localStorage.getItem('totalSeconds')){
    totalSeconds.value = localStorage.getItem('totalSeconds')
  }
  timerInterval.value = setInterval(updateTimer, 1000);
}

const stopTimer = () => {
  blockSeconds.value = 0
  localStorage.setItem('totalSeconds', totalSeconds.value)
  clearInterval(timerInterval.value);
}






const componentId = (componentName) => {
  return defineAsyncComponent(() => import(`@/components/contents/${componentName}.vue`))
}

const closeSession = async () => {
  try {
    const payload = {
      right_answers: globalStore.rightAnswers,
      wrong_answers: globalStore.wrongAnswers,
    }
    // В режиме курса бэку часто нужно course_id, иначе прогресс не обновляется в course.statuses.
    if (hasCompleteCourseContextQuery()) {
      payload.course_id = route.query.course_id
    }
    await api.sendUserSummary(testData.value.data.data.id, payload)
    devAutoplaySummaryReport.value = {
      attempted: true,
      ok: true,
      error: null
    }
  } catch (err) {
    devAutoplaySummaryReport.value = {
      attempted: true,
      ok: false,
      error: err?.message || String(err)
    }
    console.error(err)
  }
}

const scrollToTop = () => {
  window.scrollTo(0, 0);
}

const checkClose = async (action) => {
  if (action.closeSessionPick && !isGame.value) {
    await closeSession()
  }
  if(isGame.value && action.closeSessionPick) {

    setTimeout(() => {
      try {
        void persistQuest(true);

      } catch (e) {

      }
    }, 0);
  }
}

/**
 * Отзыв отправляется один раз на шаг. sendFeedback() зовут три разные ветки
 * (переход по шагу, переход по кнопке и closeSession), и по «Завершить» срабатывали
 * две подряд — в сервисе появлялись два одинаковых отзыва с разницей в секунду
 * (ТЗ-дополнение-2, п.6). Ключ — internal_id шага, чтобы повторное прохождение
 * другого шага с анкетой отправлялось нормально.
 */
const feedbackSentForStep = ref(null)

const sendFeedback = async () => {
      const feedbackStepId = gameQuestions.value?.[step.value]?.internal_id ?? null
      if (feedbackStepId !== null && feedbackSentForStep.value === feedbackStepId) {
        return
      }
      feedbackSentForStep.value = feedbackStepId
      contentFeedback.value = actualView.value.content.find(item => item.componentName === "ContentFeedback").componentData
      // Новый формат анкеты (N вопросов-шкал 1-5 + пожелания) — если его нет
      // (componentData.questions), остаёмся на старом одиночном rating/feedbackText.
      const hasSurvey = Array.isArray(contentFeedback.value.questions) && contentFeedback.value.questions.length
      const surveyRatings = hasSurvey ? { ...(contentFeedback.value.ratings || {}) } : null
      const wishesText = hasSurvey ? (contentFeedback.value.wishesText || '') : null

      await sendingAnswer({
          "blockTime": blockTime.value,
          "hiddenBlock": true,
          "feedbackRating": contentFeedback.value.rating,
          "feedbackText": contentFeedback.value.feedbackText,
          ...(hasSurvey ? { "surveyRatings": surveyRatings, "surveyWishes": wishesText } : {}),
          "date": getDateInFormat()
          }
        )
      // ЦПРИН: платформенный POST /answers сейчас отдаёт 500 на ЛЮБОМ тесте
      // (проверено — не наш баг, бэкенд платформы), поэтому дублируем отзыв
      // напрямую в свой отдельный сервис. Срабатывает только когда была
      // активна ЦПРИН-шкала баллов (globalStore.cprinScoreBranch) — для
      // остальных сценариев с ContentFeedback это no-op.
      const feedbackApiBase = import.meta.env?.VITE_CPRIN_FEEDBACK_API
      if (feedbackApiBase && globalStore.cprinScoreBranch) {
        try {
          const request = isCprinV5Scenario.value ? async (url, options) => postCprinFeedback(url, JSON.parse(options.body)) : fetch
          await request(`${feedbackApiBase.replace(/\/$/, '')}/api/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              age_branch: globalStore.cprinScoreBranch,
              score: roundCprinScore(globalStore.cprinScore),
              max_score: Math.round(Number(globalStore.cprinScoreMax) || 0) || null,
              rating: contentFeedback.value.rating,
              text: contentFeedback.value.feedbackText,
              ...(hasSurvey ? { survey_ratings: surveyRatings, survey_wishes: wishesText } : {}),
            }),
          })
        } catch (e) {
          console.error(SESSION_LOG, 'sendFeedback:cprin_service_error', { message: e?.message })
          if (isCprinV5Scenario.value) {
            feedbackSentForStep.value = null
            throw e
          }
        }
      }
}


const doAction = async (actionArg) => {
  let action = actionArg
  // Ветвление по накопленному баллу (ЦПРИН): scoreRanges присутствует только у специально
  // сгенерированных кнопок, для всех остальных сценариев это условие никогда не выполняется.
  if (action.name === 'moveToStep' && Array.isArray(action.scoreRanges) && action.scoreRanges.length) {
    // Тем же способом, что и показ балла на экране результата (см. cprinScore.js).
    // Коэффициенты тем дробные (1.2), поэтому ~79% сумм получаются дробными, а границы
    // диапазонов в ТЗ целые: сырые 35.6 или 16.4 не попадали НИ В ОДИН диапазон и уходили
    // на запасной шаг — то есть ребёнку с задержкой показывалась «норма».
    const score = roundCprinScore(globalStore.cprinScore)
    const matched = action.scoreRanges.find((r) => score >= r.min && score <= r.max)
    if (matched) {
      action = { ...action, internalId: matched.internalId }
    }
  }
  scrollToTop()
  if (action.trackRepeatAnswer && actualView.value.isComplete) {
    stopTimer()
    await sendingAnswer({
      "totalTime": totalTime.value,
      "stepNumber": userStep.value,
      "internalId": action.internalId,
      "blockTime": blockTime.value
    })

    startTimer()
    // return;
  }

  if(action.clickAction === undefined || action.clickAction === true){
    userStep.value += 1
  }

  if (action.name === 'next') {
    if (step.value === gameQuestions.value.length - 1) {
      return
    }

    if (action.checkQuestion && !action.devTestNext) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked && !action.actionWithWrongAnswer==true) {
        return
      }
    }
    if (!action.devTestNext && (isPlatform.value && !actualView.value.isComplete || !isPlatform.value)) {
      const blockAnswers = actualView.value.content?.find(x => x.componentName === "ContentAnswers")
      if (blockAnswers) {
        let isRightCheck = true
        for (let i = 0; i < blockAnswers.componentData.answersList.length; i++) {
          if (blockAnswers.componentData.answersList[i].isChecked === undefined) {
            blockAnswers.componentData.answersList[i].isChecked = false
          }
          if (blockAnswers.componentData.answersList[i].isRight != blockAnswers.componentData.answersList[i].isChecked) {
            isRightCheck = false
            break
          }          
        }

        const answerTextList = blockAnswers.componentData.answersList.filter(x => x.isChecked).map(x => x.answerText)
        
        stopTimer()
        
        // if(testData.value.data.data.body.isRandomQuestions && !action.checkQuestion){

        //   await sendingAnswer(
        //     {
        //       "questionText": blockAnswers.componentData.questionText,
        //       "answers": answerTextList,
        //       "isRight": isRightCheck,
        //       "isHint": isHint.value,
        //       "numberTry": numberTry.value,
        //       "blockTime": blockTime.value,
        //       "totalTime": totalTime.value
        //     }
        //   )
        //   // numberTry.value = 1
        //   countAnswers(isRightCheck, isHint.value)
        //   isHint.value = false
        // }

        checkClose(action)
        // if (action.closeSessionPick) {
        //   await closeSession()
        // }
        startTimer()

        if(isRightCheck){
          numberTry.value = 1
        } else {
          numberTry.value += 1
        }
        // blockAnswers.componentData.isComplete = true
        actualView.value.isRight = isRightCheck
        actualView.value.isComplete = true
        step.value += 1
        actualView.value = gameQuestions.value[step.value].body
        stepHistory.value.push(gameQuestions.value[step.value].internal_id)

        return
        
      } else {
        stepHistory.value.push(gameQuestions.value[step.value].internal_id)
      }     
    }
    
    stopTimer()
    if(actualView.value.content?.find(item => item.componentName === "ContentFeedback")){
      sendFeedback()
    } else {
      await sendingAnswer({
          "blockTime": blockTime.value,
          "hiddenBlock": true
          }
        )
    }
    checkClose(action)
    step.value += 1
    actualView.value = gameQuestions.value[step.value].body
      startTimer()
  }

  if (action.name === 'previous') {
    stopTimer()
    await sendingAnswer({
          "blockTime": blockTime.value,
          "hiddenBlock": true
          }
        )
      checkClose(action)
      startTimer()
    // if (step.value === 0) {
    //   return
    // }

    if (stepHistory.value.length <= 1) {
      return
    }

    if (action.checkQuestion) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked && !action.actionWithWrongAnswer==true) {
        return
      }
    }
    if(actualView.value.content?.find(component => component.componentName == 'ContentSections')){
       //Переход на шаг назад по списку
      step.value -= 1
      actualView.value = gameQuestions.value[step.value].body
    } else{
      //Переход назад по истории
    const questionIndex = gameQuestions.value.findIndex((x) => x.internal_id === stepHistory.value[stepHistory.value.length - 2])
    if (questionIndex === -1) {
      return
    }
    step.value = questionIndex
    actualView.value = gameQuestions.value[step.value].body
    stepHistory.value.pop()
  }
    }


  if (action.name === 'moveToStep') {

    // ЦПРИН: не пускаем дальше, если вопрос требует ответа (requireAnswer), а ничего не
    // выбрано. checkQuestion/actionWithWrongAnswer сюда не годятся — та проверка про
    // "правильно/неправильно", а не "выбрано ли что-то вообще" (см. коммит). Опциональное
    // поле — для сценариев без него это no-op.
    if (action.requireAnswer) {
      const answersBlock = actualView.value.content?.find((c) => c.componentName === 'ContentAnswers')
      const hasSelection = answersBlock?.componentData?.answersList?.some((a) => a.isChecked)
      if (!hasSelection) {
        // ВАЖНО: openModalWarning возвращает действие закрытия — его обязательно нужно
        // выполнить, иначе окно висит на экране поверх контента и не исчезает
        // (так сделано во всех остальных вызовах в этом файле).
        const closeAction = await openModalWarning({
          text: 'Пожалуйста, выберите вариант ответа',
          color: '#FFA000',
          image: '',
          buttons: [{ action: { name: 'closeModalWarning' }, buttonName: 'Закрыть' }],
          showTime: 2,
        })
        if (closeAction) doAction(closeAction)
        return
      }
    }

    if (action.checkQuestion) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (stepChecked === false && !action.actionWithWrongAnswer==true) {
        return
      }
    }

    const questionIndex = gameQuestions.value.findIndex((x) => x.internal_id === Number(action.internalId))
    if (questionIndex === -1) {
      return
    }
    stopTimer()

    if(actualView.value.content?.find(item => item.componentName === "ContentFeedback")){
      sendFeedback()
    } else {
      await sendingAnswer({
          "blockTime": blockTime.value,
          "hiddenBlock": true
          }
        )
    }

    await checkClose(action)
    startTimer()
    step.value = questionIndex
    actualView.value = gameQuestions.value[step.value].body
    stepHistory.value.push(gameQuestions.value[step.value].internal_id)
  }

  if (action.name === 'startAgain') {
    let iSstartAgain = true
    step.value = 0
    checkClose(action)
    getTestData(iSstartAgain)
  }

  if (action.name === 'closeModalWarning') {
    closeModalWarning()
    checkClose(action)
  }
  
  // «Завершить» с возвратом на сайт (ЦПРИН: раздел «Детям» на cprin.ru).
  // Опциональное действие: другие сценарии его не генерируют. Отзыв с шага анкеты
  // отправляем ДО ухода — иначе он потеряется вместе со страницей.
  if (action.name === 'openUrl' && action.url) {
    if (actualView.value.content?.find(item => item.componentName === "ContentFeedback")) {
      await sendFeedback()
    }
    const url = String(action.url)
    try {
      // Чек-лист встраивается на сайт центра во фрейме — уводим верхнее окно.
      window.top.location.href = url
    } catch {
      window.location.href = url
    }
    return
  }

  if (action.name === 'closeSession') {
    // ContentFeedback на закрывающем шаге раньше отправлялся только в isPlatform-режиме —
    // в обычном "game"-режиме (наш случай, ЦПРИН) "Завершить" фидбек терял. Отправляем
    // всегда, если блок ContentFeedback есть на текущем шаге — безопасно для остальных
    // сценариев (у них этого блока на closeSession-шаге нет).
    if(actualView.value.content?.find(item => item.componentName === "ContentFeedback")){
      await sendFeedback()
      const thanksClose = await openModalWarning({
        text: 'Спасибо за ваш отзыв! Благодаря Вам, мы становимся лучше!',
        color: '#14b8c4',
        image: '',
        buttons: [{ action: { name: 'closeModalWarning' }, buttonName: 'Закрыть' }],
        showTime: 4,
      })
      if (thanksClose) doAction(thanksClose)
    }
    if (isPlatform.value) {
      await closeSession()
      //Закрыть фрейм (если на одном домене)
      void 0;
    }
    if(isGame.value) {
      void persistQuest(true);
    }
  }

  if (action.name === 'doAnswerAction') {
    doAction(answerAction.value)
  }

  // if (action.trackRepeatAnswer) {
  //     answeredQuestions[action.internalId] = true // Помечаем вопрос как отвеченный
  // }
}

/**
 * Точка входа для кликов пользователя по кнопкам сценария.
 *
 * Пока действие в работе, повторные клики игнорируются: между проверкой ответа,
 * модалкой и сетевым запросом проходит около секунды, и второй клик успевал
 * запустить проверку того же вопроса заново — попытка поднималась с 1 до 2,
 * и ответ терялся для статистики.
 *
 * Кнопки модалок и внутренние вызовы doAction идут напрямую, мимо обёртки:
 * они срабатывают как раз тогда, когда внешнее действие ещё висит в await,
 * и блокировать их нельзя — сценарий остановится.
 */
const onUserAction = async (actionArg) => {
  if (actionInFlight.value) {
    console.warn(SESSION_LOG, 'doAction:ignored_while_in_flight', { name: actionArg?.name })
    return
  }
  actionInFlight.value = true
  if (isCprinV5Scenario.value) cprinActionStatus.value = 'Обрабатываем…'
  try {
    await doAction(actionArg)
  } catch (error) {
    if (!isCprinV5Scenario.value) throw error
    cprinActionStatus.value = 'Не удалось отправить данные. Проверьте соединение и повторите нажатие.'
  } finally {
    actionInFlight.value = false
    if (cprinActionStatus.value === 'Обрабатываем…') cprinActionStatus.value = ''
  }
}

const chooseAction = (action) => {
  answerAction.value = action
}




//Проверка Questions//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

const checkQuestion = async () => {
  for (let i = 0; i < actualView.value.content.length; i++) {
    
    //Проверяем ответы
    // Вопросы ЦПРИН (scoreBranch) проверяются и при повторном заходе: по «Предыдущий
    // вопрос» родитель возвращается изменить ответ, и isComplete не должен это глушить.
    if (actualView.value.content[i].componentName === 'ContentAnswers' && (!actualView.value.content[i].componentData.isComplete || actualView.value.content[i].componentData.scoreBranch)) {
      actualView.value.content[i].componentData.numberTry = actualView.value.content[i].componentData.numberTry? actualView.value.content[i].componentData.numberTry + 1 :1
      numberTry.value = actualView.value.content[i].componentData.numberTry
      // Снимок попытки и ключ вопроса берём СЕЙЧАС, до любых await. Ниже идут
      // модалка и сетевой запрос — за это время общие ref'ы успевают измениться,
      // и статистика, посчитанная по ним, теряла ответы.
      const tryNo = actualView.value.content[i].componentData.numberTry
      const questionKey = resolveQuestionStatsKey(i)

      let contentIsCheked = false
      let hintUsed = false
      if (actualView.value.content[i].componentData.answerCollections && actualView.value.content[i].componentData.answerCollections.length > 0) {
        contentIsCheked = await checkCollections(actualView.value.content[i].componentData) // Проверяем правильность
        hintUsed = await checkAnswerHints(actualView.value.content[i].componentData, contentIsCheked)  // Проверяем на подсказку
        let answerList = actualView.value.content[i].componentData.answersList.filter(x => x.isChecked).map(x => x.answerText)

          await sendingAnswer(
          {
            "questionText": actualView.value.content[i].componentData.questionText,
            "answers": answerList,
            "isRight": contentIsCheked,
            "numberTry": tryNo,
            "isHint": hintUsed,
          }
        )
      }
      else {
        contentIsCheked = await checkAnswersNew(actualView.value.content[i].componentData)
        hintUsed = await checkAnswerHints(actualView.value.content[i].componentData, contentIsCheked)  // Проверяем на подсказку
        applyCprinScore(actualView.value.content[i].componentData)
        let answerList = actualView.value.content[i].componentData.answersList.filter(x => x.isChecked).map(x => x.answerText)

          await sendingAnswer(
          {
            "questionText": actualView.value.content[i].componentData.questionText,
            "answers": answerList,
            "isRight": contentIsCheked,
            "numberTry": tryNo,
            "isHint": hintUsed,
          }
        )
      }

      if(contentIsCheked){
          actualView.value.content[i].componentData.isComplete = true
        }
        countAnswers({ questionKey, isRight: contentIsCheked, hintUsed, tryNo })
        return contentIsCheked 
    }


    if (actualView.value.content[i].componentName === 'ContentSections' && !actualView.value.content[i].componentData.isComplete) {
      let contentIsCheked = await checkSections(actualView.value.content[i])
      actualView.value.content[i].componentData.isComplete = contentIsCheked
      if (!contentIsCheked) {
        return contentIsCheked
      }
    }

    if (actualView.value.content[i].componentName === 'ContentAcceptCheckbox') {
      let contentIsCheked = await checkAcceptCheckbox(actualView.value.content[i])
      if (!contentIsCheked) {
        return contentIsCheked
      }
    }

    if (actualView.value.content[i].componentName === 'ContentTransfers') {
      let contentIsCheked = await checkTransfers(actualView.value.content[i])
      if (!contentIsCheked) {
        return contentIsCheked
      }
    }

    if (actualView.value.content[i].componentName === 'ContentImagesAnswers' && !actualView.value.content[i].componentData.answersData.isComplete) {
      actualView.value.content[i].componentData.numberTry = actualView.value.content[i].componentData.numberTry? actualView.value.content[i].componentData.numberTry + 1 :1
      let contentIsCheked = await checkAnswers(actualView.value.content[i].componentData.answersData)
      if (!contentIsCheked) {
        await checkAnswerHints(actualView.value.content[i].componentData.answersData, contentIsCheked)
        return contentIsCheked
      }
      else{
        actualView.value.content[i].componentData.answersData.isComplete = true
      }      
    }

    if (actualView.value.content[i].componentName === 'ContentCorridor' && !actualView.value.content[i].componentData.isComplete) {
      const corridorData = actualView.value.content[i].componentData
      let contentIsCheked = true
      if (corridorData.markCompletedDoors) {
        const doors = Array.isArray(corridorData.doors) ? corridorData.doors : []
        contentIsCheked = doors.length > 0 && doors.every((door) => door?.isComplete === true)
      }
      corridorData.isComplete = contentIsCheked
      if (!contentIsCheked) {
        return contentIsCheked
      }
    }
  }
  numberTry.value += 1
  return true
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////




const checkCollections = async (answersData) => {
  const matchList = []
  let hasWrongAnswers = false
  
  for (let i = 0; i < answersData.answerCollections.length; i++) {
    let isMatch = true
    for (let j = 0; j < answersData.answersList.length; j++) {
      if (answersData.answersList[j].isChecked && !answersData.answerCollections[i].selectedIdList.find(x=>x===answersData.answersList[j].id)) {
        isMatch = false
        break
      }
      if (!answersData.answersList[j].isChecked && answersData.answerCollections[i].selectedIdList.find(x=>x===answersData.answersList[j].id)) {
        isMatch = false
        break
      }
    }
    
    matchList.push({
      "index": i,
      "id": answersData.answerCollections[i].id,
      "isMatch": isMatch
    })
  }

  let hasWrongCollection = true
  if (matchList.find(x => x.isMatch === true)) {
    hasWrongCollection = false
  }

  let matchCount = matchList.reduce((sum, x) => sum + x.isMatch? 1 :0, 0)
  let action = ""

  if (matchCount === 0 || matchCount > 1) {
    if (answersData.warnings) {
      action = await openModalWarning(answersData.allInorrectPartlyIncorrect)
      doAction(action)
    }
    
    return false
  }

  for (let i = 0; i < matchList.length; i++) {
    
    if (matchList[i].isMatch && answersData.answerCollections[matchList[i].index].isRight) {
      if (answersData.answerCollections[matchList[i].index].useCollectionWarning) {
        if (answersData.warnings) {
          action = await openModalWarning(answersData.answerCollections[matchList[i].index].collectionWarning)
          doAction(action)
        }
        return true
      }
      else {
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allCorrect)
          doAction(action)
        }
        return true
      }
    }
    else if (matchList[i].isMatch && !answersData.answerCollections[matchList[i].index].isRight){
      if (answersData.answerCollections[matchList[i].index].useCollectionWarning) {
        if (answersData.warnings) {
          action = await openModalWarning(answersData.answerCollections[matchList[i].index].collectionWarning)
          doAction(action)
        }
      }
      else {
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allInorrectPartlyIncorrect)
          doAction(action)
        }
      }
      return false
    }
  }

}

const checkAnswersNew = async (answersData) => {
  let isAlt = false
  for (let i = 0; i < answersData.answersList.length; i++) {
    if (answersData.answersList[i].isRightAlt === true) {
      isAlt = true
      break
    }    
  }
  
  if (isAlt) {

    const withoutNotRequired = answersData.answersList.filter(x => !x.notRequired)
    const answersList1 = withoutNotRequired.map((x) => {
        return {isRight: x.isRight, isChecked: x.isChecked}
    })
    const answersList2 = withoutNotRequired.map(x => {
        return {isRight: x.isRightAlt, isChecked: x.isChecked} 
    })
    let wasAnswered1 = chekWasAnswered(answersList1)
    let wasAnswered2 = chekWasAnswered(answersList2)
    let areWrongAnswers = false

    for (let i = 0; i < withoutNotRequired.length; i++) {
      if (!withoutNotRequired[i].isRight && !withoutNotRequired[i].isRightAlt && withoutNotRequired[i].isChecked) {
        areWrongAnswers = true
        break
      }    
    }
    
    let arrayText = wasAnswered1 + wasAnswered2 + areWrongAnswers
    let action = ""
    switch (arrayText) {
      case "partnothingfalse":
      case "nothingpartfalse":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.partlyCorrect)
          doAction(action)
        }
        return false
      case "allnothingfalse":
      case "nothingallfalse":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allCorrect)
          if (action) {
            doAction(action)
          }
        }
        return true
      case "partpartfalse":
      case "partnothingtrue":
      case "nothingparttrue":
      case "partparttrue":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.partlyCorrectpartlyIncorrect)
          doAction(action)
        }
        return false
      case "partallfalse":
      case "allpartfalse":
      case "allallfalse":
      case "allnothingtrue":
      case "nothingalltrue":
      case "partalltrue":
      case "allparttrue":
      case "allalltrue":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allCorrectPartlyIncorrect)
          doAction(action)
        }
        return false
      case "nothingnothingtrue":
      case "nothingnothingfalse":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allInorrectPartlyIncorrect)
          doAction(action)
        }
        return false
      default:

    }
  }
  else {
    return checkAnswers(answersData)
  }  
}

const chekWasAnswered = (answersList) => {
  const totalCorrectAnswers = answersList.reduce(
    (total, x) => (x.isRight ? (total += 1) : total),
    0
  )
  const totalCorrectlyAnswered = answersList.reduce(
    (total, x) => (x.isChecked && x.isRight ? (total += 1) : total),
    0
  )
  if (totalCorrectlyAnswered===0) {
    return "nothing"
  }
  else if (totalCorrectAnswers===totalCorrectlyAnswered) {
    return "all"
  }
  else {
    return "part"
  }
  

}

const checkAnswers = async (answersData) => {
  
  // answersData.numberTry = answersData.numberTry? answersData.numberTry + 1 :1

  const totalAnswers = answersData.answersList.reduce(
    (total, x) => (!x.notRequired ? (total += 1) : total),
    0
  )
  const totalCorrectAnswers = answersData.answersList.reduce(
    (total, x) => (!x.notRequired && x.isRight ? (total += 1) : total),
    0
  )
  const totalCorrectlyAnswered = answersData.answersList.reduce(
    (total, x) => (!x.notRequired && x.isChecked && x.isRight ? (total += 1) : total),
    0
  )
  const totalIncorrectlyAnswered = answersData.answersList.reduce(
    (total, x) => (!x.notRequired && x.isChecked && !x.isRight ? (total += 1) : total),
    0
  )

  // 1)Заданные комбинации ответов
  if (answersData.combinationOfAnswers?.length > 0) {
    let checkedAnswers = answersData.answersList.reduce((total, x, index) => {
      if (x.isChecked) {
        total += (index + 1).toString() + ','
      }
      return total
    }, '')
    checkedAnswers = checkedAnswers ? checkedAnswers.slice(0, -1) : checkedAnswers

    const findCombination = answersData.combinationOfAnswers.find(x => x.name === checkedAnswers)
    if (findCombination) {
      if (answersData.warnings) {
        let action = await openModalWarning(findCombination.combinationWarning)
        doAction(action)
      }
      return findCombination.isCorrect
    }
  }
  //2)Все верные
  if (totalCorrectAnswers === totalCorrectlyAnswered && !totalIncorrectlyAnswered) {
    if (answersData.warnings) {
      let action = await openModalWarning(answersData.allCorrect)
      if (action) {
        doAction(action)
      }
    }
    return true
  }
  //3)Все неверные/часть неверных !
  if (totalCorrectlyAnswered === 0) {
    if (answersData.warnings) {
      let action = await openModalWarning(
        answersData.allInorrectPartlyIncorrect
      )
      doAction(action)
    }
    return false
  }
  //4)Часть верных
  if (totalCorrectlyAnswered < totalCorrectAnswers && totalIncorrectlyAnswered === 0) {
    if (answersData.warnings) {
      let action = await openModalWarning(answersData.partlyCorrect)
      doAction(action)
    }
    return false
  }
  //5)Часть верных + неверные !
  if (totalCorrectlyAnswered < totalCorrectAnswers && totalIncorrectlyAnswered > 0) {
    if (answersData.warnings) {
      let action = await openModalWarning(
        answersData.partlyCorrectpartlyIncorrect
      )
      doAction(action)
    }
    return false
  }
  //6)Все верные + неверные
  if (totalCorrectAnswers === totalCorrectlyAnswered && totalIncorrectlyAnswered > 0) {
    if (answersData.warnings) {
      let action = await openModalWarning(
        answersData.allCorrectPartlyIncorrect
      )
      doAction(action)
    }
    return false
  }  
}

//Проверить на подсказки
/**
 * Показать подсказку, если она положена на этой попытке.
 * Возвращает true, если подсказка была показана — вызывающий сам решает, что с этим
 * делать. Раньше функция писала в общий ref isHint, и признак протекал на соседние
 * вопросы: ветка moveToStep его не сбрасывала.
 */
const checkAnswerHints = async (answersData, isRight) => {
    // A correct retry does not display a hint and must not be logged as one.
    if (isRight) return false
    if (answersData.hints && (answersData.numberTry >= answersData.totalHints)) {
    let modalAction = {}
    if(!isRight) {
      modalAction = await openModalWarning(answersData.hintWarning)
    }
    //--
    // if (answersData.useModalHint && !isRight) {
      if (!isRight) {
        // modalHintData.value.answerCollection = answersData.
        const answerCollectionsShort = []

        if(answersData.answerCollections){
          for (let i = 0; i < answersData.answerCollections.length; i++) {
            if (answersData.answerCollections[i].isRight) {
              const selectedAnswers = answersData.answersList.filter((x)=> answersData.answerCollections[i].selectedIdList.find(y => y === x.id))
              answerCollectionsShort.push(
                {
                  "collectionName": answersData.answerCollections[i].name,
                  "selectedAnswers": selectedAnswers            
                }
              )
            }        
          }
      } else {
        const selectedAnswers = answersData.answersList.filter((x)=> x.isRight)
        answerCollectionsShort.push(
              {
                "collectionName": 'Верные ответы:',
                "selectedAnswers": selectedAnswers            
              }
            )
      }
        

      modalHintData.value.answerCollections = answerCollectionsShort
      modalHintData.value.modalHintDescription = answersData.modalHintDescription
      modalHintVisible.value = true
    }
      //---

    if (modalAction) {
      doAction(modalAction)
    }

    // if (!answersData.useModalHint) {
    //   answersData.answersList = answersData.answersList.map(x => ({...x, isChecked: x.isRight}))
    //   answersData.isComplete = true
    // }
    return true
  }
  return false
}

//Проверить секции
const checkSections = async (contentSections) => {
  for (let i = 0; i < contentSections.componentData.sectionsList.length; i++) {
    if (!contentSections.componentData.sectionsList[i].isComplete) {
      let action = await openModalWarning(contentSections.componentData.warningParameters

      //   {
      //     "text": "Не все исследования просмотрены",
      //     "color": "#FF6D6D",
      //     "image": "",
      //     "showTime": 0,
      //     "buttons": [
      //       {
      //         "buttonName": "Закрыть",
      //         "action": {
      //           "name": "closeModalWarning"
      //         }
      //       }
      //     ]
      //   }
      )
      doAction(action)
      return false
    }    
  }
  return true
}

const checkAcceptCheckbox = async (contentAcceptCheckbox) => {
  if (!contentAcceptCheckbox.componentData.isAccepted) {
      let action = await openModalWarning(contentAcceptCheckbox.componentData.warningParameters)
      doAction(action)
      return false
  }
  return true
}

const checkTransfers = async(contentTransfers) => {
  let findIsSelected = false
  for (let i = 0; i < contentTransfers.componentData.transfersList.length; i++) {
    if (contentTransfers.componentData.transfersList[i].isSelected) {
      findIsSelected = true
      doAction(contentTransfers.componentData.transfersList[i].action)
    }
  }
  if (!findIsSelected) {
    let action = await openModalWarning(contentTransfers.componentData.warningParameters)
      doAction(action)
      return false
  }
  
}

//Модальное окно Предупреждение
const modalWarningData = ref({ text: '', color: '', image: '', buttons: [] })
const showModalWarning = ref(false)

const openModalWarning = async (warningData, dontClose) => {
  modalWarningData.value = warningData
  showModalWarning.value = true
  
  if (warningData.showTime) {
    if(warningData.showTime < 30){
      warningData.showTime = warningData.showTime*1000
    }
    if (!dontClose) {
      await sleep(warningData.showTime)
      return { name: 'closeModalWarning' }
    }
  }
  else {
    if (!dontClose) {
      await sleep(1000)
      return { name: 'closeModalWarning' }
    }
  }
}
const closeModalWarning = () => {
  modalWarningData.value = { text: '', color: '', image: '', buttons: [] }
  showModalWarning.value = false
}

const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const calculateTime = () => {
  const currentDate = new Date()
  const passedTime = currentDate - startDate.value

  const secondsDifference = Math.floor(passedTime / 1000);

  const hours = Math.floor(secondsDifference / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((secondsDifference % 3600) / 60).toString().padStart(2, '0');
  const seconds = (secondsDifference % 60).toString().padStart(2, '0');

  const formattedPassedTime = `${hours}:${minutes}:${seconds}`;

  return formattedPassedTime
}

function formatDate (inputDate) {
  const dateObject = new Date(inputDate);

  const day = dateObject.getDate().toString().padStart(2, '0');
  const month = (dateObject.getMonth() + 1).toString().padStart(2, '0'); // Месяцы в JavaScript начинаются с 0
  const year = dateObject.getFullYear();
  const hours = dateObject.getHours().toString().padStart(2, '0');
  const minutes = dateObject.getMinutes().toString().padStart(2, '0');
  const seconds = dateObject.getSeconds().toString().padStart(2, '0');

  return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
}

const getDateInFormat = () => {
  let currentDate = new Date();
  let day = currentDate.getDate().toString().padStart(2, '0');
  let month = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // +1 потому что месяцы начинаются с 0
  let year = currentDate.getFullYear();
  return `${day}.${month}.${year}`;
};

const closeModalHint = () => {
  modalHintVisible.value = false
}

const EMBED_AUTOPLAY_MSG_SOURCE = 'scenarios_front_autoplay'

function isScenarioPlayerInIframe() {
  try {
    return typeof window !== 'undefined' && window.self !== window.top
  } catch {
    return true
  }
}

const postEmbedAutoplay = (type, payload = {}) => {
  const legacyEmbedFlag = route.query.embed === '1' || route.query.embed === 'true'
  if (!isScenarioPlayerInIframe() && !legacyEmbedFlag) return
  const tid = Number(route.params.id)
  if (!Number.isFinite(tid)) return
  const po = route.query.parentOrigin
  const targetOrigin =
    po != null && String(Array.isArray(po) ? po[0] : po).trim()
      ? decodeRouteParentOrigin()
      : '*'
  try {
    return // Backend-only player: no iframe message transport.
  } catch (err) {
    console.warn('[MainGame] embed postMessage', err)
  }
}

/** Авто-закрытие iframe после завершения автопрохода (только в режиме встраивания). */
function scheduleAutoplayClose(delayMs = 2000) {
  if (!isScenarioPlayerInIframe()) return
  setTimeout(() => {
    try { void 0 } catch { /* noop */ }
  }, delayMs)
}

const scenarioAutoplay = createScenarioAutoplayRunner({
  getActualView: () => actualView.value,
  getGameQuestions: () => gameQuestions.value,
  getStep: () => step.value,
  getQuestionTypeId: () => Number(gameQuestions.value?.[step.value]?.question_type_id) || 0,
  doAction,
  chooseAction,
  closeModalHint,
  isModalHintVisible: () => modalHintVisible.value,
  nextTick,
  maxTicks: 4000,
  maxWrongHintAttempts: 30,
  onAutoplayStart: () => {
    resetDevAutoplaySummaryReport()
    postEmbedAutoplay('started', {})
  },
  onAutoplayStoppedLastStep: () => {
    showDevAutoplayTestResultModal.value = true
  },
  onAutoplayEnd: (info) => {
    postEmbedAutoplay('finished', {
      ...info,
      summaryAttempted: devAutoplaySummaryReport.value.attempted,
      summaryOk: devAutoplaySummaryReport.value.ok,
      summaryError: devAutoplaySummaryReport.value.error
    })
    scheduleAutoplayClose(3000)
  }
})

/** Q+W+Y: автопроход с правильными ответами сразу, без фазы неверных ответов */
const scenarioAutoplayCorrect = createScenarioAutoplayRunner({
  getActualView: () => actualView.value,
  getGameQuestions: () => gameQuestions.value,
  getStep: () => step.value,
  getQuestionTypeId: () => Number(gameQuestions.value?.[step.value]?.question_type_id) || 0,
  doAction,
  chooseAction,
  closeModalHint,
  isModalHintVisible: () => modalHintVisible.value,
  nextTick,
  maxTicks: 4000,
  skipHintPhase: true,
  onAutoplayEnd: (info) => {
    postEmbedAutoplay('finished', { ...info })
    scheduleAutoplayClose(2000)
  }
})

/** Запуск автопрохода по ссылке из конструктора (?autoplay=1), без ручного Q+W+T */
const devAutoplayFromQueryStarted = ref(false)
let devAutoplayFromQueryTimeoutId = null

watch(
  () => route.params.id,
  () => {
    devAutoplayFromQueryStarted.value = false
    if (devAutoplayFromQueryTimeoutId != null) {
      clearTimeout(devAutoplayFromQueryTimeoutId)
      devAutoplayFromQueryTimeoutId = null
    }
  }
)

watch(
  [() => gameQuestions.value, () => actualView.value, () => route.query.autoplay, () => route.params.id],
  () => {
    const raw = route.query.autoplay
    if (raw !== '1' && raw !== 'true') return
    if (devAutoplayFromQueryStarted.value) return
    const qs = gameQuestions.value
    if (!Array.isArray(qs) || !qs.length) return
    if (!actualView.value) return
    devAutoplayFromQueryStarted.value = true
    nextTick(() => {
      if (devAutoplayFromQueryTimeoutId != null) clearTimeout(devAutoplayFromQueryTimeoutId)
      devAutoplayFromQueryTimeoutId = setTimeout(() => {
        devAutoplayFromQueryTimeoutId = null
        if (scenarioAutoplay.isRunning()) return
        scenarioAutoplay.start()
      }, 450)
    })
  },
  { flush: 'post' }
)

/** Тестовый переход по шагам: Q+W+E (удерживать Q и W, затем E) — не срабатывает в полях ввода */
const showDevStepPicker = ref(false)
const devChordKeysHeld = new Set()

const isEditableTarget = (target) => {
  if (!target || typeof target !== 'object') return false
  const el = target.closest?.('input, textarea, select, [contenteditable="true"]')
  return !!el
}

const closeDevStepPicker = () => {
  showDevStepPicker.value = false
}

const openDevStepPicker = () => {
  if (!Array.isArray(gameQuestions.value) || !gameQuestions.value.length) return
  if (!actualView.value) return
  showDevStepPicker.value = true
}

const goToDevNextByJson = async () => {
  if (!actualView.value) return
  // QW+D: только линейный «next» без проверок (галочки, ответы, коридор и т.д.) — для тестирования.
  // Обычный проход по кнопкам по-прежнему вызывает doAction без devTestNext.
  await doAction({
    name: 'next',
    checkQuestion: false,
    devTestNext: true
  })
}

const isResearchStepForHotkey = (question) => {
  if (!question || typeof question !== 'object') return false
  const content = Array.isArray(question?.body?.content) ? question.body.content : []
  return content.some((item) => item?.componentName === 'ContentLabReport')
}

const goToNextResearchStep = async () => {
  const questions = Array.isArray(gameQuestions.value) ? gameQuestions.value : []
  if (!questions.length || !actualView.value) return
  const total = questions.length
  for (let shift = 1; shift <= total; shift += 1) {
    const idx = (step.value + shift) % total
    const candidate = questions[idx]
    if (!isResearchStepForHotkey(candidate)) continue
    const internalId = Number(candidate?.internal_id)
    if (!Number.isFinite(internalId)) continue
    await doAction({
      name: 'moveToStep',
      internalId,
      checkQuestion: false,
      clickAction: false
    })
    return
  }
}

const onDevChordKeydown = (e) => {
  if (e.repeat) return
  if (isEditableTarget(e.target)) return
  const code = e.code
  if (code === 'Escape' && showDevAutoplayTestResultModal.value) {
    e.preventDefault()
    closeDevAutoplayTestResultModal()
    return
  }
  if (code === 'Escape' && showDevStepPicker.value) {
    e.preventDefault()
    closeDevStepPicker()
    return
  }
  if (code !== 'KeyQ' && code !== 'KeyW' && code !== 'KeyE' && code !== 'KeyD' && code !== 'KeyF' && code !== 'KeyT' && code !== 'KeyY') return
  devChordKeysHeld.add(code)
  if (code === 'KeyE' && devChordKeysHeld.has('KeyQ') && devChordKeysHeld.has('KeyW')) {
    e.preventDefault()
    openDevStepPicker()
  }
  if (code === 'KeyD' && devChordKeysHeld.has('KeyQ') && devChordKeysHeld.has('KeyW')) {
    e.preventDefault()
    goToDevNextByJson()
  }
  if (code === 'KeyF' && devChordKeysHeld.has('KeyQ') && devChordKeysHeld.has('KeyW')) {
    e.preventDefault()
    goToNextResearchStep()
  }
  if (code === 'KeyT' && devChordKeysHeld.has('KeyQ') && devChordKeysHeld.has('KeyW')) {
    e.preventDefault()
    if (scenarioAutoplay.isRunning()) {
      if (typeof scenarioAutoplay.abortUser === 'function') {
        scenarioAutoplay.abortUser()
      } else {
        scenarioAutoplay.stop()
      }
    } else {
      scenarioAutoplayCorrect.stop()
      scenarioAutoplay.start()
    }
  }
  if (code === 'KeyY' && devChordKeysHeld.has('KeyQ') && devChordKeysHeld.has('KeyW')) {
    e.preventDefault()
    if (scenarioAutoplayCorrect.isRunning()) {
      if (typeof scenarioAutoplayCorrect.abortUser === 'function') {
        scenarioAutoplayCorrect.abortUser()
      } else {
        scenarioAutoplayCorrect.stop()
      }
    } else {
      scenarioAutoplay.stop()
      scenarioAutoplayCorrect.start()
    }
  }
}

const onDevChordKeyup = (e) => {
  const code = e.code
  if (code === 'KeyQ' || code === 'KeyW' || code === 'KeyE' || code === 'KeyD' || code === 'KeyF' || code === 'KeyT' || code === 'KeyY') {
    devChordKeysHeld.delete(code)
  }
}

const goToDevStep = async (internalId) => {
  const id = Number(internalId)
  if (!Number.isFinite(id)) return
  const questionIndex = gameQuestions.value.findIndex((x) => x.internal_id === id)
  if (questionIndex === -1) return
  closeDevStepPicker()
  if (questionIndex === step.value) return
  await doAction({
    name: 'moveToStep',
    internalId: id,
    checkQuestion: false,
    clickAction: false
  })
}

const isDevStepCorridor = (question) => {
  const content = question?.body?.content
  if (!Array.isArray(content)) return false
  return content.some((item) => item?.componentName === 'ContentCorridor')
}

const reviewNavigation = createReviewNavigation({
  win: window,
  enabled: () => isGame.value && !isPlatformLikeRoute(),
  getTestId: () => route.params.id,
  getQuestions: () => gameQuestions.value,
  isReady: () => reviewBootReady.value,
  isBusy: () => actionInFlight.value || scenarioAutoplay.isRunning() || scenarioAutoplayCorrect.isRunning(),
  navigate: async (internalId) => {
    // Preview navigation deliberately skips answer submission and scoring.
    const index = gameQuestions.value.findIndex(q => Number(q.internal_id) === internalId)
    stopTimer()
    closeDevStepPicker()
    closeModalWarning()
    modalHintVisible.value = false
    answerAction.value = undefined
    step.value = index
    actualView.value = gameQuestions.value[index].body
    if (stepHistory.value.at(-1) !== internalId) stepHistory.value.push(internalId)
    startTimer()
    await nextTick()
    scrollToTop()
    document.querySelector('.game-container')?.scrollTo(0, 0)
  }
})
onBeforeMount(() => reviewNavigation.start())
watch([gameQuestions, actualView, reviewBootReady], () => reviewNavigation.announce())

// const shuffleAnswers = () => {
//   if (componentData.answersList) {
//     for (let i = componentData.answersList.length - 1; i > 0; i--) {
//       const j = Math.floor(Math.random() * (i + 1));
//       [componentData.answersList[i], componentData.answersList[j]] = [componentData.answersList[j], componentData.answersList[i]];
//     }
//   }
// }

// const initTelegram = () => {
//   let tg = window.Telegram;
//   if (tg != undefined) {
//     tg.WebApp.expand();
//     if (tg.WebApp != undefined && tg.WebApp.initData != undefined) {

//       let unsafe = tg.WebApp.initDataUnsafe;
//       if (!unsafe) {

//         return;
//       }
//       user.value = unsafe.user;

//       tg.WebApp.backgroundColor = "#3d3d3d";
//       tg.WebApp.headerColor = "#212121";
//     }
//   }

// }


onMounted(() => {
  // shuffleAnswers();
  getTestData()
  startTimer()
  // initTelegram()
  window.addEventListener('keydown', onDevChordKeydown, true)
  window.addEventListener('keyup', onDevChordKeyup, true)
})

onBeforeUnmount(() => {
  reviewNavigation.stop()

  clearEmbedBootstrapTimer()
  if (devAutoplayFromQueryTimeoutId != null) {
    clearTimeout(devAutoplayFromQueryTimeoutId)
    devAutoplayFromQueryTimeoutId = null
  }
  scenarioAutoplay.stop()
  showDevAutoplayTestResultModal.value = false
  window.removeEventListener('keydown', onDevChordKeydown, true)
  window.removeEventListener('keyup', onDevChordKeyup, true)
})

</script>

<style>
.source-review-badge{position:fixed;right:12px;top:12px;z-index:9999;background:#164c72;color:white;padding:8px 14px;border-radius:8px;font:14px/1.4 system-ui;pointer-events:none}


.embed-bootstrap-overlay {
  position: fixed;
  inset: 0;
  z-index: 9998;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.92);
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
}

.embed-bootstrap-card {
  max-width: 420px;
  padding: 24px 28px;
  border-radius: 12px;
  border: 1px solid #cfe8ef;
  background: #f8fcfd;
  box-shadow: 0 8px 28px rgba(0, 47, 73, 0.08);
}

.embed-bootstrap-title {
  margin: 0 0 12px;
  font-size: 1.1rem;
  font-weight: 700;
  color: #274470;
}

.embed-bootstrap-text {
  margin: 0 0 10px;
  font-size: 0.95rem;
  line-height: 1.45;
  color: #3d556e;
}

.embed-bootstrap-text code {
  font-size: 0.85em;
  background: #e8f4f8;
  padding: 2px 6px;
  border-radius: 4px;
}

.embed-bootstrap-warn {
  margin: 12px 0 0;
  font-size: 0.9rem;
  color: #b45309;
}

.embed-bootstrap-error {
  color: #dc2626;
  font-weight: 500;
  word-break: break-word;
}

.game-container {
  display: flex;
  justify-content: center;
  background-color: v-bind("testStyle.windowBackgroundColor");
  width: 80%;
  max-height: 90%;
  min-height: 50%;
  padding: 40px;
  box-sizing: border-box;
  overflow-y: auto;
  border: 2px solid #00ADD9;
  border-radius: 10px;

}

/* Текстовые шаги ЦПРИН (окна результата и рекомендаций) — см. isCompactLayout.
   Класс ставится только внутри прохождения ЦПРИН и только на шагах без картинок
   и ответов, поэтому вёрстка остальных сценариев не меняется.
   Что чиним: карточка держала min-height 50% экрана, и под кнопками оставалась
   пустая половина окна; текст при этом растягивался на всю ширину (на широком
   мониторе — больше 1400px в строке), читать такое неудобно. */
/* Ряд с «Предыдущий вопрос» (ТЗ-2, п.5): сама кнопка — штатная .content-buttons-item,
   тут только убираем растяжку и лишние отступы, чтобы она села вплотную под
   вариантами ответа, а не улетала в низ карточки. */
.content-buttons--cprin-prev {
  flex-grow: 0;
  padding: 6px 0 0;
}

/* Шаг-вопрос ЦПРИН: вертикаль поджата, чтобы весь экран помещался без прокрутки.
   Картинка не имела ограничения по высоте и на ноутбуке занимала половину окна —
   кнопка возврата оказывалась за срезом карточки. Ограничение в vh: на низких
   экранах картинка ужимается, на высоких не раздувается сверх разумного.
   Класс ставится только на вопросах ЦПРИН — другие сценарии не затронуты. */
.game-container--cprin-question {
  padding-top: 24px;
  padding-bottom: 20px;
}

.game-container--cprin-question .content-image-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0;
}

.game-container--cprin-question .content-image-image {
  width: auto;
  max-width: 100%;
  max-height: clamp(160px, 34vh, 340px);
  object-fit: contain;
}

/* Низкие экраны (ноутбуки 1366x768 и окна с открытой панелью разработчика):
   ужимаем картинку сильнее и поджимаем отступы, иначе кнопка возврата упирается
   в нижний край карточки. Ориентируемся на ВЫСОТУ окна, а не на ширину. */
@media screen and (max-height: 760px) {
  .game-container--cprin-question {
    padding-top: 16px;
    padding-bottom: 12px;
  }
  .game-container--cprin-question .content-image-image {
    max-height: 25vh;
  }
  .game-container--cprin-question .content-buttons--cprin-prev {
    padding-top: 2px;
  }
}

@media screen and (max-height: 620px) {
  .game-container--cprin-question .content-image-image {
    max-height: 21vh;
  }
}

.game-container--compact {
  min-height: auto;
  align-items: center;
  /* Карточка по ширине текста: иначе узкая колонка висит посреди широкого окна. */
  width: min(80%, 860px);
}

.game-container--compact .game-content {
  height: auto;
  /* Комфортная длина строки вместо всей ширины экрана. */
  max-width: 760px;
  margin: 0 auto;
  /* Воздух между абзацами текста, списком и кнопками. */
  gap: 22px;
}

.game-container--compact .content-text {
  /* 22px при кегле 18 — тесно для сплошного текста. */
  line-height: 28px;
}

.game-container--compact .content-text p {
  margin: 0 0 14px;
}

.game-container--compact .content-text p:last-child {
  margin-bottom: 0;
}

/* Нумерованный список рекомендаций: отступ, чтобы номера не липли к краю. */
.game-container--compact .content-text ol,
.game-container--compact .content-text ul {
  margin: 0;
  padding-left: 24px;
}

.game-container--compact .content-text li {
  margin-bottom: 10px;
}

.game-container--compact .content-text li:last-child {
  margin-bottom: 0;
}


.result-container{
  width: 48%;
}

.game-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 95%;
  justify-content: center;
}

.content-images-wrapper {
  width: 50%;
  flex: 0 0 auto;
  margin-right: 20px;
}

.other-components-wrapper {
  display: flex;
  flex-direction: column;

  width: 100%;
  justify-content: center;
  min-height: 60vh;
  padding-right: 1vw;
  padding-left: 1vw;
}

.question-info{
  margin-top: 5vh;
  font-family: "Inter", sans-serif;
  font-size: 24px;
  margin-left: auto;
  margin-right: auto;
}




.game-wrapper{
  background-image: v-bind("urlBackgroundImage");
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center center;

  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
}

/* Шаг с коридором — без рамки и полей, область игры на весь viewport, картинка коридора заполняет оставшееся место */
.game-wrapper--corridor-fullscreen {
  align-items: stretch;
  justify-content: stretch;
  padding: 0;
}

.game-wrapper--corridor-fullscreen .game-container--corridor-fullscreen {
  width: 100%;
  max-width: 100%;
  max-height: 100%;
  min-height: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 0;
  overflow: hidden;
  box-sizing: border-box;
}

.game-wrapper--corridor-fullscreen .game-content--corridor-fullscreen {
  width: 100%;
  max-width: 100%;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  flex: 1;
  margin: 0;
  padding: 0;
  overflow: hidden;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.game-wrapper--corridor-fullscreen .game-content--corridor-fullscreen > *:not(.content-corridor) {
  flex: 0 0 auto;
}

.game-wrapper--corridor-fullscreen .content-corridor {
  width: 100%;
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.game-wrapper--corridor-fullscreen .corridor-image-wrap {
  flex: 1;
  width: 100%;
  min-height: 0;
  height: 100%;
}

.game-wrapper--corridor-fullscreen .corridor-image {
  width: 100%;
  height: 100%;
  object-fit: fill;
}




@media screen and (max-width: 1300px){
  .game-container {
    width: 88%;
    max-height: 92%;
  }
  .game-wrapper--corridor-fullscreen .game-container--corridor-fullscreen {
    width: 100%;
    max-height: 100%;
  }
}

@media screen and (max-width: 768px){
  .chat-wrapper{
    overscroll-behavior: contain;
    touch-action: none;
    height: 100dvh;
    overflow: hidden;
  }
}

/* Модалка выбора шага (Q+W+E) — только для тестирования */
.dev-step-picker-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
}

.dev-step-picker-dialog {
  width: min(520px, 100%);
  max-height: min(80vh, 640px);
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dev-step-picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.dev-step-picker-title {
  font-family: Montserrat, sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #0f3a62;
}

.dev-step-picker-close {
  border: none;
  background: transparent;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
  color: #64748b;
  padding: 0 4px;
}

.dev-step-picker-close:hover {
  color: #0f172a;
}

.dev-step-picker-hint {
  margin: 0;
  padding: 10px 16px;
  font-size: 13px;
  color: #475569;
  background: #f8fafc;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.dev-step-picker-hint kbd {
  font-family: ui-monospace, monospace;
  font-size: 12px;
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid #cbd5e1;
  background: #fff;
}

.dev-step-picker-list {
  list-style: none;
  margin: 0;
  padding: 8px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}

.dev-step-picker-item {
  width: 100%;
  text-align: left;
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  column-gap: 12px;
  row-gap: 2px;
  padding: 10px 12px;
  margin: 0 0 6px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  font-family: Inter, sans-serif;
}

.dev-step-picker-item:hover {
  border-color: #00add9;
  background: #f0f9ff;
}

.dev-step-picker-seq {
  grid-row: 1 / span 2;
  align-self: center;
  font-weight: 700;
  color: #00add9;
  min-width: 2ch;
}

.dev-step-picker-name {
  font-size: 15px;
  color: #0f172a;
}

.dev-step-picker-meta {
  font-size: 12px;
  color: #64748b;
}

.dev-step-picker-item--current .dev-step-picker-item {
  border-color: #0f3a62;
  background: #eff6ff;
}

.dev-step-picker-item--corridor .dev-step-picker-item {
  border-color: #f2cf3a;
  background: #fff7cc;
}

.dev-step-picker-item--corridor .dev-step-picker-seq {
  color: #a36d00;
}

.dev-step-picker-item--current.dev-step-picker-item--corridor .dev-step-picker-item {
  border-color: #d3ac00;
  background: #ffe98a;
}

.dev-autoplay-test-result-dialog {
  padding-bottom: 16px;
}

.dev-autoplay-test-result-hint {
  margin: 0;
  padding: 10px 16px;
  font-size: 12px;
  color: #64748b;
  border-bottom: 1px solid #e5e7eb;
}

.dev-autoplay-test-result-hint kbd {
  font-family: ui-monospace, monospace;
  font-size: 11px;
  padding: 1px 5px;
  border-radius: 4px;
  border: 1px solid #cbd5e1;
  background: #fff;
}

.dev-autoplay-test-result-dl {
  margin: 0;
  padding: 14px 16px;
  font-size: 14px;
  color: #0f172a;
}

.dev-autoplay-test-result-dl dt {
  font-weight: 600;
  color: #334155;
  margin-top: 10px;
}

.dev-autoplay-test-result-dl dt:first-child {
  margin-top: 0;
}

.dev-autoplay-test-result-dl dd {
  margin: 4px 0 0;
}

.dev-autoplay-test-result-btn {
  margin: 0 16px;
  padding: 10px 20px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-family: Montserrat, sans-serif;
  font-size: 15px;
  background: #00add9;
  color: #fff;
}

.dev-autoplay-test-result-btn:hover {
  background: #0098c0;
}

@media screen and (max-width: 480px){
html, body {
  overflow: auto !important;
  position: static !important;
  min-height: 100dvh !important;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
}

#app {
  overflow: visible !important;
  position: relative !important;
  min-height: 100dvh !important;
  width: 100% !important;
}

.game-wrapper{
  overscroll-behavior: none;
  touch-action: pan-y;
  height: 100dvh;
  min-height: 100dvh;
  overflow: hidden;
  position: relative;
  width: 100vw;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  box-sizing: border-box;
}

.game-container{
  display: flex;
  justify-content: center;
  /* Без flex-start карточка растягивает .game-content на свою высоту: содержимое
     уезжает за край внутреннего блока, а сам контейнер считает, что всё поместилось,
     и не прокручивается — кнопки «Закрыть»/«Далее» становились недоступны. */
  align-items: flex-start;

  background-color: v-bind("testStyle.windowBackgroundColor");

  width: 92%;
  height: auto;
  /* Один скролл-контейнер: короткий контент центрируется, длинный прокручивается. */
  max-height: calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  min-height: auto;
  padding-right: 0;
  padding-left: 0;

  box-sizing: border-box;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;

  border: 1px solid #FFFFFF;
  border-color: v-bind("testStyle.windowBorderColor");
  
  margin: 0;
  border-radius: 0px;
  box-sizing: border-box;
  overflow-x: hidden;
  position: relative;
  padding-bottom: 16px;
}

  .game-wrapper--corridor-fullscreen .game-container--corridor-fullscreen {
    width: 100%;
    max-height: 100dvh;
    min-height: 100dvh;
    height: 100dvh;
    /* Коридор занимает весь экран, поэтому картинку растягиваем как раньше. */
    align-items: stretch;
  }
.game-content{

  display: flex;
  flex-direction: column;

  width: 90%;
  height: auto;
  min-height: auto;
  /* Только visible по обеим осям: пара «overflow-x: hidden» + «overflow-y: visible»
     по спецификации превращает y в auto, и внутри карточки появлялся второй,
     невидимый скролл вместо прокрутки самой карточки. По горизонтали обрезает
     .game-container. */
  overflow: visible;
  max-width: 100%;
  padding: 0;
  margin: 0;
  box-sizing: border-box;
  justify-content: flex-start;
  padding-bottom: 16px;
}

  .game-wrapper--corridor-fullscreen .game-content--corridor-fullscreen {
    overflow-y: auto;
    overflow-x: hidden;
  }

  .other-components-wrapper {
    flex-direction: column;
    width: 100%;
    margin: 0;
    padding: 0;
    align-items: center;
    height: auto;
    /* Базовые 60vh на телефоне держали пустое место под короткими ответами. */
    min-height: auto;
    box-sizing: border-box;
    overflow-y: visible;
  }
  .content-images-wrapper {
    height: auto;
    flex-direction: column;
    width: 100%;
    margin: 0;
    padding: 0;
    align-items: center;
    box-sizing: border-box;
    overflow-y: visible;
  }
  
  .result-container {
    width: 100%;
    height: auto;
    min-height: auto;
    overflow-y: visible;
  }

}
</style>

<style src="../styles/cprin-v5.css"></style>
<style src="../styles/cprin-scroll.css"></style>

<style scoped>
.quest-save-error{position:fixed;bottom:16px;left:16px;right:16px;z-index:100000;display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap;padding:14px;background:#fff4d8;border-radius:14px;color:#27384a;font:16px/1.4 sans-serif;box-shadow:0 2px 12px #0003}.quest-save-error button{padding:10px 16px;border:0;border-radius:12px;background:#3973c5;color:white;font:inherit;cursor:pointer}
</style>
