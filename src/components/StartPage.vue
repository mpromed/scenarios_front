<template>
  <!-- <button @click="GET_TESTS()">Все тесты</button> -->
  <div class="start-page-wrapper">
    <div class="grid-container">
      <div v-for="test in testsList" class="item_wrapper"  @click="openGame(test.id)">
        <img v-if="test.image_url_1" :src="test.image_url_1" alt="Scenario Image" class="scenario-image">
        <img v-if="!test.image_url_1" :src="stubImage" alt="Scenario Image" class="scenario-image">
        <div class="scenario_info">
          <div class="title" v-if="!test.title">{{ test.name }}</div>
          <div class="title" v-if="test.title">{{ test.title }}</div>
          <div class="subtitle">{{ test.subtitle }}</div>
          <div class="text" v-if="!test.text_body">{{ test.description }}</div>
          <div class="text" v-if="test.text_body">{{ test.text_body }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import stubImage from '@/assets/images/stub-img.png'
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
    testsList.value.sort((a, b) => {
      if (a.name.toLowerCase() > b.name.toLowerCase()) {
        return 1;
      }
      if (a.name.toLowerCase() < b.name.toLowerCase()) {
        return -1;
      }
      // a должно быть равным b
      return 0;
    })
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
  display: flex;
  justify-content: center;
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


.grid-container{
  margin-top: 19vh;
  width: 67vw;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2vw;
}
.scenario_info{
  /* width: calc(33vw - 20vh); */
  display: flex;
  flex-direction: column;
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  margin-left: 1vw;
}
.item_wrapper {
  cursor: pointer;
  border: 1px solid #C8C8C8;
  display: flex;
}
.scenario-image{
  height: 20vh;
  min-width: 20vh;
}
.title{
  margin-top: 1.7vh;
  font-size: 24px;
  line-height: 29px;
}
.subtitle{
  margin-top: 2vh;
  font-size: 20px;
  line-height: 24px;
}
.text{
  margin-top: 1.8vh;
  font-size: 16px;
  line-height: 20px;
}
@media screen and (max-width: 480px){

.scenario-image{
  height: 14vh;
  min-width: 14vh;
}

.grid-container{
  margin-top: 2vh;
  width: 94vw;
  grid-template-columns: 1fr;
}
.title{
  margin-top: 1.7vh;
  font-size: 20px;
  line-height: 24px;
}
.subtitle{
  margin-top: 1.4vh;
  font-size: 16px;
  line-height: 20px;
}
.text{
  margin-top: 1.3vh;
  font-size: 14px;
  line-height: 18px;
}
}
</style>