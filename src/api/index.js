import axios from 'axios'
import { BASE_URL } from '@/constants'

/** POST /user/answers и /user/test/:id/summary требуют заголовки Authorization и session-id */
export const DEBUG_API =
  import.meta.env.DEV || String(import.meta.env.VITE_DEBUG_API || '').toLowerCase() === 'true'

const attachNoCacheTimestamp = (client) => {
  client.interceptors.request.use((config) => {
    const method = `${config?.method || 'get'}`.toLowerCase()
    if (method !== 'get') return config
    const params = config.params && typeof config.params === 'object' ? config.params : {}
    return {
      ...config,
      params: {
        ...params,
        _t: Date.now(),
      },
    }
  })
  return client
}

/**
 * Один экземпляр axios для всего API — иначе Bearer/session-id на axios.defaults
 * не гарантированно попадают в каждый axios.create({ baseURL }).
 */
export const apiClient = attachNoCacheTimestamp(
  axios.create({
    baseURL: BASE_URL,
    timeout: 120_000,
  })
)

function maskHeader(v, max = 14) {
  if (v == null) return '(нет)'
  const s = String(v)
  if (s.length <= max) return `${s.slice(0, 4)}…`
  return `${s.slice(0, 6)}…(len=${s.length})`
}

function headerGet(headers, name) {
  if (!headers) return null
  if (typeof headers.get === 'function') {
    return headers.get(name) || headers.get(name.toLowerCase())
  }
  return headers[name] || headers.common?.[name]
}

function fullUrl(config) {
  if (!config) return ''
  return `${config.baseURL || ''}${config.url || ''}`
}

/** Всегда: платформенные POST без заголовков почти всегда дают 101 */
function warnIfPlatformPostMissingHeaders(config) {
  if (!config) return
  const method = `${config.method || ''}`.toLowerCase()
  if (method !== 'post') return
  const url = fullUrl(config)
  if (!url.includes('user/answers') && !/\/user\/test\/[^/]+\/summary/.test(url)) return
  const defAuth = apiClient.defaults.headers.common?.Authorization
  const defSess = apiClient.defaults.headers.common?.['session-id']
  if (!defAuth || !defSess) {
    console.warn('[scenarios_api] ⚠ запрос без Bearer или session-id (ожидайте 101)', {
      url,
      hasAuthorization: Boolean(defAuth),
      hasSessionId: Boolean(defSess),
      hint: 'Токен: postMessage от платформы; session-id: после GET user/course/.../test/...',
    })
  }
}

function logOutgoingApi(config) {
  if (!DEBUG_API || !config) return
  const url = fullUrl(config)
  const h = config.headers
  const auth = headerGet(h, 'Authorization')
  const sess = headerGet(h, 'session-id') || headerGet(h, 'Session-Id')
  const defAuth = apiClient.defaults.headers.common?.Authorization
  const defSess = apiClient.defaults.headers.common?.['session-id']
  console.info('[scenarios_api]', config.method?.toUpperCase(), url, {
    hasAuthorization: Boolean(auth || defAuth),
    authorizationPreview: (auth || defAuth)
      ? maskHeader(String(auth || defAuth).replace(/^Bearer\s+/i, ''))
      : null,
    hasSessionId: Boolean(sess || defSess),
    sessionIdPreview: (sess || defSess) ? maskHeader(sess || defSess) : null,
  })
  if (config.data && typeof config.data === 'object') {
    try {
      const { question_id, test_id, course_id } = config.data
      console.info('[scenarios_api] POST body', {
        question_id,
        test_id,
        course_id,
        bodyPreview:
          config.data.body && typeof config.data.body === 'object'
            ? Object.keys(config.data.body).slice(0, 12)
            : typeof config.data.body,
      })
    } catch {
      /* noop */
    }
  }
}

function pickTraceId(error) {
  const h = error?.response?.headers
  let fromHeaders = null
  if (h && typeof h.get === 'function') {
    fromHeaders = h.get('x-trace-id') || h.get('X-Trace-Id')
  }
  return (
    error?.response?.data?.['x-trace-id'] ??
    fromHeaders ??
    error?.response?.headers?.['x-trace-id']
  )
}

/** Всегда в консоль при ошибке HTTP (в т.ч. production), иначе «пустая консоль» при DEBUG_API=false */
function logApiErrorAlways(error) {
  const status = error?.response?.status
  const data = error?.response?.data
  console.error('[scenarios_api] ❌ HTTP error', {
    url: fullUrl(error?.config),
    path: error?.config?.url,
    method: error?.config?.method,
    status,
    error_code: data?.error_code,
    description: data?.description,
    traceId: pickTraceId(error),
  })
}

apiClient.interceptors.request.use((config) => {
  warnIfPlatformPostMissingHeaders(config)
  logOutgoingApi(config)
  return config
})

apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    logApiErrorAlways(error)
    return Promise.reject(error)
  }
)

export const setToken = (token) => {
  if (!token) {
    delete apiClient.defaults.headers.common.Authorization
    return
  }
  apiClient.defaults.headers.common.Authorization = `Bearer ${token}`
}

export const setSession = (session) => {
  if (session == null || session === '') {
    delete apiClient.defaults.headers.common['session-id']
    delete apiClient.defaults.headers.common['Session-Id']
    return
  }
  // Axios может нормализовать регистр заголовков; ставим оба варианта для надёжности.
  apiClient.defaults.headers.common['session-id'] = session
  apiClient.defaults.headers.common['Session-Id'] = session
}

/**
 * Ответ GET test / user/test / user/course/.../test/... — session для заголовка session-id.
 * Бэкенд может отдать session_id или sessionId.
 */
export function extractSessionIdFromTestResponse(res) {
  const d = res?.data?.data ?? res?.data
  if (!d || typeof d !== 'object') return null

  const candidates = [
    d.session_id,
    d.sessionId,
    d.session_uuid,
    d.sessionUuid,
    d.session?.id,
    d.session?.session_id,
    d.session?.sessionId,
    d.session?.uuid,
    d.session?.session_uuid,
    d.test_session_id,
    d.testSessionId,
  ]

  for (const raw of candidates) {
    if (raw == null || raw === '') continue
    return String(raw)
  }
  return null
}

export default {
  getTest(id) {
    // Публичный эндпоинт: не шлём Bearer/session-id, иначе браузер может делать preflight/OPTIONS,
    // а часть стендов отвечает на OPTIONS/нестандартные заголовки неожиданно (в т.ч. 404).
    return apiClient.get(`test/${id}`, {
      headers: {
        Authorization: undefined,
        'session-id': undefined,
        'Session-Id': undefined,
      },
    })
  },
  getPublicTests() {
    return apiClient.get(`public-tests`, {
      headers: {
        Authorization: undefined,
        'session-id': undefined,
        'Session-Id': undefined,
      },
    })
  },

  sendAnswer(data) {
    return apiClient.post(`answers`, data)
  },

  getUserTest(id) {
    return apiClient.get(`user/test/${id}`)
  },

  getUserCourseTest(group_id, division_id, course_id, test_id) {
    const params = new URLSearchParams({ group_id: group_id ?? '' })
    if (division_id != null && division_id !== '' && String(division_id) !== 'undefined') {
      params.set('division_id', division_id)
    }
    return apiClient.get(`user/course/${course_id}/test/${test_id}?${params.toString()}`)
  },

  /** POST body: { question_id, test_id, course_id?, body } + заголовки Authorization, session-id */
  sendUserAnswer(data) {
    return apiClient.post(`user/answers`, data)
  },

  sendUserSummary(id, data) {
    return apiClient.post(`user/test/${id}/summary`, data)
  },
}
