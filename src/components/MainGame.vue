<template>
  <ModalWarning
    v-if="showModalWarning"
    :text="modalWarningData.text"
    :color="modalWarningData.color"
    :image="modalWarningData.image"
    :buttons="modalWarningData.buttons"
    @action="doAction($event)"
  />
  <div v-if="actualView" class="game-wrapper">
    <div class="game-container">
      <!-- <div class="scroll-container"> -->
      <div v-if="actualView.content" class="game-content">
        <TestTimer v-if="testParams.time" :time="testParams.time" />
        <template v-for="content in actualView.content" :key="content.id">
          <component
            :is="componentId(content.componentName)"
            :testStyle="testStyle"
            v-model:componentData="content.componentData"
            @action="doAction($event)"
          />
        </template>
      </div>
      <!-- </div> -->
    </div>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/api'
import gameDataJSON from '@/data/data.json'
import ModalWarning from '@/components/ModalWarning.vue'
import TestTimer from '@/components/TestTimer.vue'

const route = useRoute()
const gameQuestions = ref()
const step = ref(0)
const actualView = ref()
const testParams = ref()
const testStyle = ref({
  "backgroundImage": "https://ec888558-9aef-47ea-b714-138f4c46d9f3.selstorage.ru/files/style10/bg_office_small.jpg",
  "windowBorderColor": "#FFFFFF",
  "windowBackgroundColor": "#FFFFFF",
  "titleColor": "#0F3A62",
  "subtitleColor": "#0F3A62",
  "textColor": "#000000",
  "buttonColor": "#00C0E7",
  "buttonColorHover": "#00C0E7",
  "borderButtonColor": "#00C0E7",
  "borderButtonColorHover": "#00C0E7",
  "buttonTextColor": "#FFFFFF",
  "buttonTextColorHover": "#FFFFFF"
})

const urlBackgroundImage = computed(() => `url(${testStyle.value.backgroundImage})`)

//Загрузка с бэка
const getTestData = async () => {
  try {
    const testData = await api.getTest(route.params.id)
    testParams.value = testData.data.data.body
    gameQuestions.value = testData.data.data.questions.sort((a, b) => a.seq_no - b.seq_no)
    actualView.value = gameQuestions.value[step.value].body
    console.log(testData)

    if (testData.data.data.global_style) {
      for (const key of Object.keys(testData.data.data.global_style)) {
        if (testData.data.data.global_style[key]) {
          testStyle.value[key] = testData.data.data.global_style[key]
        }
      }
    }

    document.title = testData.data.data.name

  } catch (error) {
    console.log(error)
  }  
}
getTestData()

// // Локальная загрузка JSON
// gameQuestions.value = gameDataJSON.data.data.questions
// gameQuestions.value.sort((a, b) => a.seq_no - b.seq_no)
// actualView.value = gameQuestions.value[step.value].body


// const testStyle = gameDataJSON.data.data.body.testStyle

// console.log(testStyle);

const componentId = (componentName) => {
  return defineAsyncComponent(() => import(`@/components/contents/${componentName}.vue`))
}

const doAction = async (action) => {
  if (action.name === 'next') {
    if (step.value === gameQuestions.value.length - 1) {
      return
    }
    if (action.checkQuestion) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked) {
        return
      }
    }
    step.value += 1
    actualView.value = gameQuestions.value[step.value].body
  }

  if (action.name === 'previous') {
    if (step.value === 0) {
      return
    }
    if (action.checkQuestion) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked) {
        return
      }
    }    
    step.value -= 1
    actualView.value = gameQuestions.value[step.value].body
  }

  if (action.name === 'moveToStep') {
    if (action.checkQuestion) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked) {
        return
      }
    }

    const questionIndex = gameQuestions.value.findIndex((x) => x.internal_id === Number(action.internalId))
    if (questionIndex === -1) {
      console.log("Не найден internalId для перехода");
      return
    }
    step.value = questionIndex
    actualView.value = gameQuestions.value[step.value].body
  }

  if (action.name === 'startAgain') {
    step.value = 0
    getTestData()
  }

  if (action.name === 'closeModalWarning') {
    closeModalWarning()
  }
}

const checkQuestion = async () => {

  for (let i = 0; i < actualView.value.content.length; i++) {
    
    //Проверяем ответы
    if (actualView.value.content[i].componentName === 'ContentAnswers' && !actualView.value.content[i].componentData.isComplete) {
      let contentIsCheked = await checkAnswers(actualView.value.content[i].componentData)
      if (!contentIsCheked) {
        await checkAnswerHints(actualView.value.content[i].componentData)
        return contentIsCheked
      }
      else {
        actualView.value.content[i].componentData.isComplete = true
      }      
    }

    if (actualView.value.content[i].componentName === 'ContentSections' && !actualView.value.content[i].componentData.isComplete) {
      let contentIsCheked = await checkSections(actualView.value.content[i])
      actualView.value.content[i].componentData.isComplete = contentIsCheked
      if (!contentIsCheked) {
        return contentIsCheked
      }
    }

    if (actualView.value.content[i].componentName === 'ContentAcceptCheckbox') {
      let contentIsCheked = await checkAcceptCheckbox(actualView.value.content[i])
      if (!contentIsCheked) {
        return contentIsCheked
      }
    }

    if (actualView.value.content[i].componentName === 'ContentTransfers') {
      let contentIsCheked = await checkTransfers(actualView.value.content[i])
      if (!contentIsCheked) {
        return contentIsCheked
      }
    }

    if (actualView.value.content[i].componentName === 'ContentImagesAnswers' && !actualView.value.content[i].componentData.answersData.isComplete) {
      let contentIsCheked = await checkAnswers(actualView.value.content[i].componentData.answersData)
      if (!contentIsCheked) {
        await checkAnswerHints(actualView.value.content[i].componentData.answersData)
        return contentIsCheked
      }
      else{
        actualView.value.content[i].componentData.answersData.isComplete = true
      }      
    }
  }
  return true
}

const checkAnswers = async (answersData) => {

  answersData.numberTry = answersData.numberTry? answersData.numberTry + 1 :1

  const totalAnswers = answersData.answersList.reduce(
    (total, x) => (!x.notRequired ? (total += 1) : total),
    0
  )
  const totalCorrectAnswers = answersData.answersList.reduce(
    (total, x) => (!x.notRequired && x.isRight ? (total += 1) : total),
    0
  )
  const totalCorrectlyAnswered = answersData.answersList.reduce(
    (total, x) => (!x.notRequired && x.isChecked && x.isRight ? (total += 1) : total),
    0
  )
  const totalIncorrectlyAnswered = answersData.answersList.reduce(
    (total, x) => (!x.notRequired && x.isChecked && !x.isRight ? (total += 1) : total),
    0
  )

  // 1)Заданные комбинации ответов
  if (answersData.combinationOfAnswers?.length > 0) {
    let checkedAnswers = answersData.answersList.reduce((total, x, index) => {
      if (x.isChecked) {
        total += (index + 1).toString() + ','
      }
      return total
    }, '')
    checkedAnswers = checkedAnswers ? checkedAnswers.slice(0, -1) : checkedAnswers

    const findCombination = answersData.combinationOfAnswers.find(x => x.name === checkedAnswers)
    if (findCombination) {
      let action = await openModalWarning(findCombination.combinationWarning)
      doAction(action)
      return findCombination.isCorrect
    }
  }
  //2)Все верные
  if (totalCorrectAnswers === totalCorrectlyAnswered && !totalIncorrectlyAnswered) {
    let action = await openModalWarning(answersData.allCorrect)
    if (action) {
      doAction(action)
    }
    return true
  }
  //3)Все неверные/часть неверных !
  if (totalCorrectlyAnswered === 0) {
    let action = await openModalWarning(
      answersData.allInorrectPartlyIncorrect
    )
    doAction(action)
    return false
  }
  //4)Часть верных
  if (totalCorrectlyAnswered < totalCorrectAnswers && totalIncorrectlyAnswered === 0) {
    let action = await openModalWarning(answersData.partlyCorrect)
    doAction(action)
    return false
  }
  //5)Часть верных + неверные !
  if (totalCorrectlyAnswered < totalCorrectAnswers && totalIncorrectlyAnswered > 0) {
    let action = await openModalWarning(
      answersData.partlyCorrectpartlyIncorrect
    )
    doAction(action)
    return false
  }
  //6)Все верные + неверные
  if (totalCorrectAnswers === totalCorrectlyAnswered && totalIncorrectlyAnswered > 0) {
    let action = await openModalWarning(
      answersData.allCorrectPartlyIncorrect
    )
    doAction(action)
    return false
  }  
}

//Проверить на подсказки
const checkAnswerHints = async (answersData) => {
  if (answersData.hints && (answersData.numberTry >= answersData.totalHints)) {
    let modalAction = await openModalWarning(answersData.hintWarning)
    if (modalAction) {
      doAction(modalAction)
    }
    answersData.answersList = answersData.answersList.map(x => ({...x, isChecked: x.isRight}))
    answersData.isComplete = true
  }
  // return false
}

//Проверить секции
const checkSections = async (contentSections) => {
  for (let i = 0; i < contentSections.componentData.sectionsList.length; i++) {
    if (!contentSections.componentData.sectionsList[i].isComplete) {
      let action = await openModalWarning(contentSections.componentData.warningParameters

      //   {
      //     "text": "Не все исследования просмотрены",
      //     "color": "#FF6D6D",
      //     "image": "",
      //     "showTime": 0,
      //     "buttons": [
      //       {
      //         "buttonName": "Закрыть",
      //         "action": {
      //           "name": "closeModalWarning"
      //         }
      //       }
      //     ]
      //   }
      )
      doAction(action)
      return false
    }    
  }
  return true
}

const checkAcceptCheckbox = async (contentAcceptCheckbox) => {
  if (!contentAcceptCheckbox.componentData.isAccepted) {
      let action = await openModalWarning(contentAcceptCheckbox.componentData.warningParameters)
      doAction(action)
      return false
  }
  return true
}

const checkTransfers = async(contentTransfers) => {
  let findIsSelected = false
  for (let i = 0; i < contentTransfers.componentData.transfersList.length; i++) {
    if (contentTransfers.componentData.transfersList[i].isSelected) {
      findIsSelected = true
      doAction(contentTransfers.componentData.transfersList[i].action)
    }
  }
  if (!findIsSelected) {
    let action = await openModalWarning(contentTransfers.componentData.warningParameters)
      doAction(action)
      return false
  }
  
}

//Модальное окно Предупреждение
const modalWarningData = ref({ text: '', color: '', image: '', buttons: [] })
const showModalWarning = ref(false)

const openModalWarning = async (warningData) => {
  modalWarningData.value = warningData
  showModalWarning.value = true
  // if (warningData.showTime) {
  await sleep(1000)
  return { name: 'closeModalWarning' }
  // }
}
const closeModalWarning = () => {
  modalWarningData.value = { text: '', color: '', image: '', buttons: [] }
  showModalWarning.value = false
}

const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
</script>

<style>
.game-wrapper{
  /* background: url('@/assets/images/bg_office_small.jpg'); */
  /* background: url('https://ec888558-9aef-47ea-b714-138f4c46d9f3.selstorage.ru/testfiles/test-111/bg_office_small.jpg'); */
  background: v-bind("urlBackgroundImage");

  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
}
.game-container{
  display: flex;
  justify-content: center;
  
  /* background-color: v-bind('testStyle.containerStyle.backgroundColor');
  width: v-bind('widthPercent');
  max-height: 90%;
  min-height: 50%;  
  padding-top: 40px;
  padding-bottom: 40px; */

  background-color: v-bind("testStyle.windowBackgroundColor");

  width: 80%;
  max-height: 90%;
  min-height: 50%;  
  padding-top: 40px;
  padding-bottom: 40px;

  box-sizing: border-box;
  overflow-y: auto;

  border: 1px solid #FFFFFF;
  border-color: v-bind("testStyle.windowBorderColor");
}

.scroll-container{
  /* width: 100%;
  overflow-y: auto; */
}

.game-content{
  display: flex;
  flex-direction: column;
  /* justify-content: center; */
  /* align-items: center; */

  width: 90%;
  height: 95%;
  overflow-y: auto;
}

@media screen and (max-width: 480px){
  .game-container{
  width: 100%;
  min-height: 100%;
  max-height: 100%;
  padding-top: 10px;
  padding-bottom: 10px;

  box-sizing: border-box;
  overflow-y: auto;
}
.game-content{
  width: 95%;
  height: auto;
  min-height: 100%;
}

}
</style>
