// The QA parent may navigate public previews; it cannot submit answers or scores.
export const reviewOrigins = new Set([
  'https://cprinreview.80-242-61-200.sslip.io',
  'https://medqa.80-242-61-200.sslip.io'
])

export function createReviewNavigation({ win, enabled, getTestId, getQuestions, isReady = () => true, isBusy, navigate, origins = reviewOrigins }) {
  let parentOrigin = null
  let navigating = false
  const ready = () => enabled() && isReady() && Array.isArray(getQuestions()) && getQuestions().length > 0
  const post = data => {
    if (parentOrigin) win.parent.postMessage({ ...data, testId: Number(getTestId()) }, parentOrigin)
  }
  const announce = () => {
    if (ready()) post({ type: 'QA_STEP_READY', version: 1 })
  }
  const handle = async event => {
    if (!enabled() || win.parent === win || event.source !== win.parent || !origins.has(event.origin)) return
    const msg = event.data
    if (!msg || !['QA_STEP_HELLO', 'QA_STEP_JUMP'].includes(msg.type) || msg.testId !== Number(getTestId())) return
    parentOrigin = event.origin
    if (msg.type === 'QA_STEP_HELLO') { announce(); return }
    if (typeof msg.requestId !== 'string' || !msg.requestId || msg.requestId.length > 120) return
    const reply = (ok, error) => post({ type: 'QA_STEP_RESULT', requestId: msg.requestId, internalId: msg.internalId, ok, error })
    if (!ready()) { reply(false, 'Плеер ещё загружается.'); return }
    if (!Number.isSafeInteger(msg.internalId) || !getQuestions().some(q => Number(q.internal_id) === msg.internalId)) {
      reply(false, 'Этот шаг отсутствует в рабочем тесте.'); return
    }
    if (navigating || isBusy()) { reply(false, 'Дождитесь завершения текущего действия в проекте.'); return }
    navigating = true
    try { await navigate(msg.internalId); reply(true) }
    catch { reply(false, 'Не удалось открыть шаг в плеере.') }
    finally { navigating = false }
  }
  return {
    start() { win.addEventListener('message', handle) },
    stop() { win.removeEventListener('message', handle); parentOrigin = null },
    announce
  }
}
