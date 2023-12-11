import axios from 'axios'
import { BASE_URL } from '@/constants'

const api = (url = BASE_URL) => {
  return axios.create({
    baseURL: url
  })
}

// const token =
//   'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3MDI2ODgzNzYuNzQzMDc3LCJpYXQiOjE3MDE2MDgzNzYuNzQzMDc4LCJ1c2VybmFtZSI6ImFkbWluIiwicm9sZXMiOlsiYWRtaW4tcGFydCIsIm1hbmFnZS11c2VycyIsIm1hbmFnZS1yb2xlcyJdfQ.F0Y0JmMTezn6Sdyz9IspsqyKAcawzZoppkuFFQuchV0'
  
// axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

export default {
  getTest(id) {
    return api().get(`test/${id}`)
  },
  getPublicTests() {
    return api().get(`public-tests`)
  },

  createAnswer(data) {
    return api().post(`answers`, data)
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