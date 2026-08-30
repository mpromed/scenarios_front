/**
 * «Сложная форма» рекомендаций ЦПРИН (ТЗ-дополнение-3, п.2).
 *
 * В диапазоне «лёгкая задержка» список того, за чем родителю стоит понаблюдать,
 * зависит от его ответов: пункт показывается, только если по своему вопросу
 * набрано не больше maxScore. Пункт alwaysItem показывается всегда.
 *
 * Логика вынесена из MainGame.vue отдельно, чтобы её можно было проверить тестом
 * без запуска плеера (см. scripts/cprin-dynamic-list.test.mjs).
 */

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * @param {object} cfg   componentData.cprinDynamicList из сценария
 * @param {object} scores { [номер вопроса]: сырой балл ответа }
 * @returns {string[]}    пункты списка в порядке из ТЗ
 */
export function buildCprinDynamicItems(cfg, scores) {
  if (!cfg) return []
  const answers = scores || {}
  const items = (cfg.rules || [])
    .filter((rule) => {
      const score = answers[rule.q]
      // Вопрос без ответа пункт не показывает: иначе родитель увидел бы тревожную
      // формулировку по навыку, о котором его вообще не спрашивали.
      return typeof score === 'number' && score <= Number(rule.maxScore)
    })
    .map((rule) => rule.text)
  if (cfg.alwaysItem) items.push(cfg.alwaysItem)
  return items
}

/** Готовый HTML списка + завершающий абзац. Пустой список — только абзац. */
export function buildCprinDynamicHtml(cfg, scores) {
  const items = buildCprinDynamicItems(cfg, scores)
  const list = items.length ? `<ol>${items.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ol>` : ''
  const outro = cfg?.outro ? `<p>${escapeHtml(cfg.outro)}</p>` : ''
  return `${list}${outro}`
}
