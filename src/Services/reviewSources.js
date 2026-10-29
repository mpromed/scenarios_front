// Per-scenario opt-in; legacy ContentText HTML passes through byte for byte.
export function renderReviewSources(html, records, enabled, visible) {
  if (enabled !== true || visible !== true || !Array.isArray(records)) return html
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const pages = values => {
    const sorted = [...new Set((values || []).filter(n => Number.isInteger(n) && n > 0))].sort((a,b)=>a-b)
    const groups = []
    for (const n of sorted) {
      const last = groups[groups.length-1]
      if (last && last[1]+1 === n) last[1]=n
      else groups.push([n,n])
    }
    return groups.map(([a,b])=>a===b ? `${a}` : `${a}–${b}`).join(', ')
  }
  let result = html
  for (const record of records) {
    if (!/^answer-\d+-\d+$/.test(record.anchorId) || !Array.isArray(record.sources)) continue
    const sources = record.sources.map(source => {
      let title = esc(source.title)
      try {
        const url = new URL(source.url)
        if (url.protocol === 'https:' && !url.username && !url.password)
          title = `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${title}</a>`
      } catch { /* No invented link for a source without a URL. */ }
      const p = pages(source.pages)
      return title + (p ? `, с. ${p} (PDF)` : '') + ((source.refs || []).length ? ', '+source.refs.map(esc).join('; ') : '')
    }).join('; ')
    const anchor = `<span data-review-source="${record.anchorId}"></span>`
    result = result.replace(anchor, `<p class="review-source" data-review-for="${record.anchorId}">Источник: ${sources}</p>`)
  }
  return result
}

export function createSourceReviewChord({enabled,toggle,targets}) {
  const held = new Set()
  let latched = false, attached = false, started = false
  const codes = ['KeyZ','KeyX','KeyC'], capture = {capture:true}
  const reset = () => { held.clear(); latched=false }
  const editing = target => target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')
  const down = event => {
    if (event.repeat) return
    if (!enabled() || editing(event.target) || event.ctrlKey || event.metaKey || event.altKey) { reset(); return }
    if (!codes.includes(event.code)) return
    held.add(event.code)
    if (!latched && codes.every(code=>held.has(code))) { latched=true;event.preventDefault();toggle() }
  }
  const up = event => { held.delete(event.code); if (!held.size) latched=false }
  const attach = () => {
    if (attached) return
    attached=true
    for (const target of targets) {
      target.addEventListener('keydown',down,capture)
      target.addEventListener('keyup',up,capture)
      target.addEventListener('blur',reset)
    }
  }
  const detach = () => {
    if (!attached) return
    attached=false
    for (const target of targets) {
      target.removeEventListener('keydown',down,capture)
      target.removeEventListener('keyup',up,capture)
      target.removeEventListener('blur',reset)
    }
    reset()
  }
  // Removing/reloading an iframe does not run Vue's onBeforeUnmount.
  // Drop parent-window listeners when the owning document leaves.
  const owner = targets[0]
  return {
    start() {
      if (started) return
      started=true;attach()
      owner?.addEventListener('pagehide',detach)
      owner?.addEventListener('pageshow',attach)
    },
    stop() {
      started=false;detach()
      owner?.removeEventListener('pagehide',detach)
      owner?.removeEventListener('pageshow',attach)
    },
    reset,
  }
}

// Some API serializers return body as JSON text or omit it in a player response.
// Explicit false always wins. New structured, anchored fields are an opt-in when
// the top-level flag is unavailable; legacy HTML sources never enable the mode.
export function isSourceReviewEnabled(scenario) {
  const parse = value => {
    if (typeof value !== 'string') return value
    try { return JSON.parse(value) } catch { return null }
  }
  const body = parse(scenario?.body)
  if (typeof body?.reviewSourcesEnabled === 'boolean') return body.reviewSourcesEnabled
  return Array.isArray(scenario?.questions) && scenario.questions.some(question => {
    const content = parse(question?.body)?.content
    return Array.isArray(content) && content.some(block => {
      if (block?.componentName !== 'ContentText') return false
      const data = block.componentData
      return Array.isArray(data?.reviewSources) && data.reviewSources.some(record =>
        record && /^answer-\d+-\d+$/.test(record.anchorId) &&
        Array.isArray(record.sources) && record.sources.length > 0 &&
        typeof data.text === 'string' && data.text.includes(`data-review-source="${record.anchorId}"`))
    })
  })
}
