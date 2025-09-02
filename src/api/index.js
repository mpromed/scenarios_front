import axios from 'axios'
import { BASE_URL } from '@/constants'
import { SIGNIN_URL } from '@/constants'

const api = (url = BASE_URL) => {
  return axios.create({
    baseURL: url
  })
}
const api2 = (url = SIGNIN_URL) => {
  return axios.create({
    baseURL: url
  })
}

export const setToken = (token) => {
  console.log('=== SET TOKEN DEBUG ===')
  console.log('Received token:', token ? 'TOKEN_EXISTS' : 'NO_TOKEN')
  console.log('Token length:', token ? token.length : 0)
  
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
  console.log("Set Authorization header:", axios.defaults.headers.common['Authorization'])
  console.log('=== END SET TOKEN DEBUG ===')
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

  authTelegram(data) {
    console.log('=== AUTH TELEGRAM API CALL ===')
    console.log('Sending data to tg-signin:', data)
    console.log('API URL:', SIGNIN_URL + '/tg-signin')
    return api2().post(`tg-signin`, data)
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