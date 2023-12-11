<template>
  <!-- <button @click="GET_TESTS()">Все тесты</button> -->
  <div class="start-page-wrapper">
    <div class="tests-list">
      <div v-for="test in testsList" class="test-item">
        <h3>{{ test.name }}</h3>
        <div>{{ test.description }}</div>
        <button @click="openGame(test.id)">перейти</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from 'axios'
import {ref} from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/api'

const serverURL = "https://dev1.med-game.ru/api/v1"
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE2OTUzMzcxNTguOTYxMTQ2OCwiaWF0IjoxNjk0MjU3MTU4Ljk2MTE0OSwidXNlcm5hbWUiOiJhZG1pbiIsInJvbGVzIjpbImFkbWluLXBhcnQiLCJtYW5hZ2UtdXNlcnMiLCJtYW5hZ2Utcm9sZXMiXX0.EGB5gAWZ3GNpO7nKv_ZCED74G5XkneKfief-gg6mf-U"

const testsList = ref([])

// const getTests = () => {
//   axios({
//     method: 'get',
//     url: `${serverURL}/admin/tests`,
//     headers: { Authorization: `Bearer ${token}` }
//   })
//   .then((testData) => {
//     // testsList.value = testData.data.data.filter(x => x.is_active)
//     testsList.value = testData.data.data
//   })
//   .catch((error) => {
//     console.log('Ошибка:');
//     console.log(error)
//     return error
//   })
// }

// getTests()


const getPublicTests = async () => {
  try {
    const publicTests = await api.getPublicTests()
    testsList.value = publicTests.data.data
  } catch (error) {
    //TODO Сделать 404 страницу для обработки ошибок
    console.log(error)
  }
}

getPublicTests()

const router = useRouter()
const openGame = (testId) => {
  // const routeData = router.resolve({path: `/game/${id}`});
  const routeData = router.resolve({name: "game", params: {id: testId}});
  window.open(routeData.href, '_blank');
}

</script>

<style>
.start-page-wrapper{
  width: 100%;
  height: 100vh;
  /* display: flex;
  justify-content: center; */
  margin: 0 auto; 
}
.tests-list{
  width: 1400px;
  margin: auto;
  display: grid;
  grid-template-columns:repeat(3, 1fr);
  row-gap: 20px;
}
.test-item{
  display: flex;
  flex-direction: column;
  width: 90%;
  height: 150px;
  border: 1px solid black;
}
</style>