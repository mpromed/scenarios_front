import axios from 'axios'
import { BASE_URL } from '@/constants'
import { SIGNIN_URL } from '@/constants'

const attachNoCacheTimestamp = (client) => {
  client.interceptors.request.use((config) => {
    const method = `${config?.method || 'get'}`.toLowerCase()
    if (method !== 'get') return config
    const params = config.params && typeof config.params === 'object' ? config.params : {}
    return {
      ...config,
      params: {
        ...params,
        _t: Date.now()
      }
    }
  })
  return client
}

const api = (url = BASE_URL) => {
  return attachNoCacheTimestamp(axios.create({
    baseURL: url
  }))
}
const api2 = (url = SIGNIN_URL) => {
  return attachNoCacheTimestamp(axios.create({
    baseURL: url
  }))
}

export const setToken = (token) => {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

export const setSession = (session) => {
  axios.defaults.headers.common['session-id'] = session
}

// let token = ''
// axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

export default {
  getTest(id) {
    return api().get(`test/${id}`)
  },
  getPublicTests() {
    return api().get(`public-tests`)
  },

  sendAnswer(data) {
    return api().post(`answers`, data)
  },


  //Для Авторизованных пользователей
  getUserTest(id) {
    return api().get(`user/test/${id}`)    
  },

  getUserCourseTest(group_id, division_id, course_id, test_id) {
    return api().get(`user/course/${course_id}/test/${test_id}?group_id=${group_id}&division_id=${division_id}`)    
  },

  sendUserAnswer(data) {
    return api().post(`user/answers`, data)
  },

  sendUserSummary(id, data) {
    return api().post(`user/test/${id}/summary`, data)
  },


  // getStyle(id) {
  //   return api().get(`admin/style/${id}`)
  // },

  // createNewScenarious(data){
  //   return api().post(`tests`, data)
  // },
  // copyScenarious(id){
  //   return api().post(`tests/${id}`)
  // },
  // deleteScenarious(id){
  //   return api().delete(`test/${id}`)
  // },
  // getScenarious() {
  //   return api().get('tests')
  // },
  // getSingleScenarious(id) {
  //   return api().get(`test/${id}`)
  // },
  // updateSingleScenarious(id, data) {
  //   return api().put(`test/${id}`, data)
  // }
}