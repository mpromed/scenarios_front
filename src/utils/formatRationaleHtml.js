/**
 * Автоформат обоснований: «ВЕРНО» / «НЕВЕРНО» — заглавные, жирно; блок — подложка.
 * Уже размеченный HTML (класс rationale-block) не трогаем.
 * TipTap часто кладёт «1. … — Верно», «Комментарий» и «Источник» в один <p> через <br> — обрабатываем каждый сегмент.
 */
const stripForDetect = (inner) =>
  inner
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#160;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()

/** Конец строки с вердиктом (тире Unicode + дефис) */
const TRAIL_VERNO = /\s[-–—]\s*верно(?:[.\s…]*)?$/i
const TRAIL_NEVERNO = /\s[-–—]\s*неверно(?:[.\s…]*)?$/i

function normalizeLeadingVerdict(inner, kind) {
  const label = kind === 'correct' ? 'ВЕРНО' : 'НЕВЕРНО'
  let s = inner
  // Уже жирное «ВЕРНО:» в начале
  if (new RegExp(`^(?:\\s|&nbsp;)*<strong>\\s*${label}`, 'i').test(s)) {
    return s.replace(
      new RegExp(`^(\\s|&nbsp;)*<strong>\\s*${kind === 'correct' ? 'ВЕРНО|верно|Верно' : 'НЕВЕРНО|неверно|Неверно'}\\s*(:|：)?\\s*</strong>`, 'i'),
      `<strong>${label}:</strong> `
    )
  }
  if (kind === 'correct') {
    return s.replace(
      /^(?:\s|&nbsp;)*(?:<(?:strong|b)[^>]*>)?\s*(верно|ВЕРНО|Верно)(\s*[:：]?\s*)(<\/(?:strong|b)>)?/i,
      `<strong>${label}:</strong> `
    )
  }
  return s.replace(
    /^(?:\s|&nbsp;)*(?:<(?:strong|b)[^>]*>)?\s*(неверно|НЕВЕРНО|Неверно)(\s*[:：]?\s*)(<\/(?:strong|b)>)?/i,
    `<strong>${label}:</strong> `
  )
}

function highlightTrailingVerdict(inner, kind) {
  const label = kind === 'correct' ? 'ВЕРНО' : 'НЕВЕРНО'
  const verdict = kind === 'correct' ? 'Верно|верно|ВЕРНО' : 'Неверно|неверно|НЕВЕРНО'
  // Часто «- Верно» внутри одного <strong>…</strong> — не вставляем второй <strong>
  const reBeforeClose = new RegExp(
    `(\\s[-–—]\\s*)(${verdict})(\\s*)(?=(?:<\\/(?:strong|b|em|i|span|u)\\b[^>]*>))`,
    'i'
  )
  if (reBeforeClose.test(inner)) {
    return inner.replace(reBeforeClose, `$1${label}$3`)
  }
  const reEnd =
    kind === 'correct'
      ? /(\s*[-–—]\s*)(Верно|верно|ВЕРНО)(\s*)$/i
      : /(\s*[-–—]\s*)(Неверно|неверно|НЕВЕРНО)(\s*)$/i
  return inner.replace(reEnd, `$1<strong>${label}</strong>$3`)
}

function wrapSegmentIfVerdict(segment) {
  if (!segment || !segment.trim()) return null
  if (/<[^>]*\bclass=["'][^"']*rationale-block/.test(segment)) return null

  const t = stripForDetect(segment)
  if (!t) return null

  if (/^верно\b/.test(t)) {
    return `<span class="rationale-block rationale-block--correct">${normalizeLeadingVerdict(segment, 'correct')}</span>`
  }
  if (/^неверно\b/.test(t)) {
    return `<span class="rationale-block rationale-block--incorrect">${normalizeLeadingVerdict(segment, 'incorrect')}</span>`
  }
  if (TRAIL_VERNO.test(t)) {
    return `<span class="rationale-block rationale-block--correct">${highlightTrailingVerdict(segment, 'correct')}</span>`
  }
  if (TRAIL_NEVERNO.test(t)) {
    return `<span class="rationale-block rationale-block--incorrect">${highlightTrailingVerdict(segment, 'incorrect')}</span>`
  }
  return null
}

/**
 * Возвращает новое тело <p> или null, если менять нечего.
 */
function tryWrapParagraphInner(inner) {
  if (/<[^>]*\bclass=["'][^"']*rationale-block/.test(inner)) return null

  const whole = wrapSegmentIfVerdict(inner)
  if (whole !== null) return whole

  if (!/<br\s*\/?>/i.test(inner)) return null

  const br = '<br>'
  const parts = inner.split(/<br\s*\/?>/gi)
  let changed = false
  const out = parts.map((segment) => {
    const wrapped = wrapSegmentIfVerdict(segment)
    if (wrapped !== null) {
      changed = true
      return wrapped
    }
    return segment
  })

  return changed ? out.join(br) : null
}

export function formatRationaleHtml(html) {
  if (!html || typeof html !== 'string') return ''

  let working = html
  if (!/<p(\s[^>]*)?>/i.test(working.trim()) && !/</.test(working)) {
    working = `<p>${working}</p>`
  }

  return working.replace(/<p(\s[^>]*)?>([\s\S]*?)<\/p>/gi, (match, attrs, inner) => {
    const attrsStr = attrs || ''
    const next = tryWrapParagraphInner(inner)
    if (next !== null) return `<p${attrsStr}>${next}</p>`
    return match
  })
}
