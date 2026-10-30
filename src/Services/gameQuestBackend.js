const BACKENDS = new Set([
  'https://ozongame-dev.80-242-61-200.sslip.io',
  'https://ozongame-dev.80-242-61-200.sslip.io/next',
])
const SCENARIOS = { 10: { scenarioId: 414, stepId: 200 }, 11: { scenarioId: 415, stepId: 300 } }
export function gameQuestContext(query, scenarioId) {
  const uid = String(query.game_uid || '').trim()
  const questId = Number(query.game_quest)
  const attempt = String(query.game_attempt || '')
  const backend = String(query.game_backend || '').replace(/\/$/, '')
  if (!uid || uid.length > 128 || SCENARIOS[questId]?.scenarioId !== Number(scenarioId) || !/^[a-f\d-]{36}$/i.test(attempt) || !BACKENDS.has(backend)) return null
  return { uid, questId, attempt, backend, scenarioId: Number(scenarioId), finalStepId: SCENARIOS[questId].stepId }
}
export async function saveGameQuest(context, phase, stepId, send = fetch) {
  if (!context) return null
  if (!['final-step', 'finish'].includes(phase) || Number(stepId) !== context.finalStepId) throw Error('Квест ещё не завершён')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)
  try {
    const response = await send(context.backend + '/api/quests/complete', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ uid: context.uid, questId: context.questId, attempt: context.attempt, scenarioId: context.scenarioId, stepId: Number(stepId), phase }),
      keepalive: true, signal: controller.signal,
    })
    if (!response.ok) throw Error('Не удалось сохранить прохождение')
    const result = await response.json()
    if (!result.completed || (phase === 'finish' && !result.finished)) throw Error('Сервер не подтвердил прохождение')
    return result
  } finally { clearTimeout(timeout) }
}
