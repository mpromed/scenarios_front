import api, { DEBUG_API } from '@/api'

/**
 * id из query/URL/JSON в число для API. 0 — валидное значение (не обнулять через ||).
 * Дубликаты в query приходят массивом — берём первый элемент.
 */
export function coerceApiId(val) {
  if (val == null || val === '') return null
  const v = Array.isArray(val) ? val[0] : val
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

/**
 * POST /v1/user/answers
 * Заголовки: Authorization: Bearer <jwt>, session-id: <из GET user/course/.../test/... → data.session_id>
 * Тело: { question_id, test_id, course_id, body } — body — произвольный JSON статистики шага.
 */
export const sendUserStatistics = async (questionId, testId, courseId, data) => {
  const qid = coerceApiId(questionId)
  const tid = coerceApiId(testId)
  const cid = coerceApiId(courseId)
  if (qid == null || tid == null || cid == null) {
    console.error('[sendUserStatistics] не отправляем: невалидные question_id или test_id (часто у вопроса нет id, только internal_id — проверьте ответ GET)', {
      rawQuestionId: questionId,
      rawTestId: testId,
      rawCourseId: courseId,
      qid,
      tid,
      cid,
    })
    return
  }
  const payload = {
    question_id: qid,
    test_id: tid,
    course_id: cid,
    body: data,
  }
  if (DEBUG_API) {
    console.info('[sendUserStatistics] user/answers', {
      ...payload,
      body: typeof data === 'object' && data !== null ? { ...data } : data,
    })
  }
  try {
    await api.sendUserAnswer(payload)
  } catch (error) {
    const d = error?.response?.data
    console.error('[sendUserStatistics] ❌ user/answers', {
      status: error?.response?.status,
      error_code: d?.error_code,
      description: d?.description,
      fullResponse: d,
      question_id: payload.question_id,
      test_id: payload.test_id,
      course_id: payload.course_id,
    })
  }
}

export const sendStatistics = async (questionId, testId, data) => {
  const qid = coerceApiId(questionId)
  const tid = coerceApiId(testId)
  if (qid == null || tid == null) {
    console.error('[sendStatistics] не отправляем: невалидные question_id или test_id', {
      questionId,
      testId,
    })
    return
  }
  try {
    await api.sendAnswer({
      question_id: qid,
      test_id: tid,
      body: data,
    })
  } catch (error) {
    console.error('[sendStatistics] ❌ answers', error?.response?.data || error?.message)
  }
}