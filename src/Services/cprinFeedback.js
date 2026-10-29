/** Only the opt-in CPRIN v5 questionnaire uses this bounded feedback request. */
export async function postCprinFeedback(url, payload, { timeoutMs = 12000, fetchImpl = fetch } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetchImpl(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal: controller.signal,
    })
    if (!response.ok) throw new Error(`Feedback HTTP ${response.status}`)
    return response
  } finally {
    clearTimeout(timer)
  }
}
