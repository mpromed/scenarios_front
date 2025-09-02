<template>
  <ModalWarning
    v-if="showModalWarning"
    :text="modalWarningData.text"
    :color="modalWarningData.color"
    :image="modalWarningData.image"
    :buttons="modalWarningData.buttons"
    @action="doAction($event)"
  />
  <ModalHint
    v-if="modalHintVisible"
    :modalHintData="modalHintData"
    @closeModalHint="closeModalHint"
  />

  <div v-if="actualView && gameQuestions[step].question_type_id !== 5 &&  step === 0" class="game-wrapper">
    <div class="game-container"      
          :class="{
            'result-container': hasContentResult,
          }">
      <div v-if="actualView.content" class="game-content">
        <!-- Отображение информации о текущем вопросе -->

        <div class="content-images-wrapper" v-if="hasContentImages">
          <template v-for="content in actualView.content" :key="content.id">
            <component
              v-if="isContentImages(content.componentName)"
              :is="componentId(content.componentName)"
              :testStyle="testStyle"
              v-model:componentData="content.componentData"
              @action="doAction($event)"
              @chooseAction="chooseAction($event)"
            />
          </template>
        </div>
        <div class="other-components-wrapper">
            <!-- <div v-if="hasContentAnswers" class="question-info">
              Вопрос {{ answerIndex }} из {{ globalStore.contentAnswersCount }}
            </div> -->
          <template v-for="content in actualView.content" :key="content.id">
            <component
              v-if="!isContentImages(content.componentName)"
              :is="componentId(content.componentName)"
              :testStyle="testStyle"
              :step="step"
              v-model:componentData="content.componentData"
              @action="doAction($event)"
              @chooseAction="chooseAction($event)"
            />
          </template>
        </div>
      </div>
    </div>
  </div>

<!-- Для второй страницы -->
  <div v-if="actualView&&gameQuestions[step].question_type_id!==5 && step > 0" class="game-wrapper">
    <div class="game-container-step-1">
      <div v-if="actualView.content" class="game-content-step-1">
        <template v-for="content in actualView.content" :key="content.id">
          <component
            :is="componentId(content.componentName)"
            :testStyle="testStyle"
            :step = "step"
            v-model:componentData="content.componentData"
            @action="doAction($event)"
            @chooseAction="chooseAction($event)"
          />
        </template>
      </div>
    </div>
  </div>

  <div v-if="actualView&&gameQuestions[step].question_type_id===5&&actualView.chatData" class="chat-wrapper">
    <chatMain
    :chatData="actualView.chatData"
    :testStyle="testStyle"
    @action="doAction($event)"
    />
  </div>
  
  <!-- <div>{{ user }}</div> -->
</template>

<script setup>
import { ref, defineAsyncComponent, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/api'
import axios from 'axios'
import { sendStatistics, sendUserStatistics } from '@/Services/statistics';
import {setToken, setSession} from '@/api'
import gameDataJSON from '@/data/data.json'
import ModalWarning from '@/components/ModalWarning.vue'
import ModalHint from '@/components/ModalHint.vue'
import {useGlobalStore} from '@/stores/globalStore.js'
import chatMain from '@/components/chat/chatMain.vue'

const globalStore = useGlobalStore()

const route = useRoute()
const gameQuestions = ref()

const startDate = ref()

const timerInterval = ref()
const totalSeconds = ref(0)
const blockSeconds = ref(0)
const blockTime = ref()
const totalTime = ref()

const testData = ref()
const isPlatform = ref(false)
const isGame = ref(false)
const numberTry = ref(1)
const rightAnswers = ref(0)
const wrongAnswers = ref(0)
const isHint = ref(false)
const modalHintVisible = ref(false)
const modalHintData = ref({})
const answerBeforeHint = ref()

const contentFeedback = ref()

const user = ref({})
const authData = ref({})

// Функция для проверки, является ли компонент ContentImages
const isContentImages = (componentName) => {
  return componentName === 'ContentImages';
};

// Проверка наличия ContentImages
const hasContentImages = computed(() => {
  return actualView.value.content.some(content => isContentImages(content.componentName));
});

const hasContentAnswers = computed(() => {
  return actualView.value.content.some(content => content.componentName === 'ContentAnswers');
});

const hasContentResult = computed(() => {
  return actualView.value.content.some(content => content.componentName === 'ContentResult');
});


const step = ref(0)
const userStep = ref(0)
const actualView = ref()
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

const answerAction = ref()
const stepHistory  = ref([])
const answerIndex = ref(1)

const urlBackgroundImage = computed(() => `url(${testStyle.value.backgroundImage})`)

//Случайное число из диапазона min ( включено ) и max ( не включено )
const randomNumber = (min, max) => {
  return Math.random() * (max - min) + min;
}

const countAnswers = (isRight, isHint) => {

  if(isRight){
    answerIndex.value++
  }

  if(isHint == false && numberTry.value == 1){
    if(isRight){
      globalStore.rightAnswers += 1
      rightAnswers.value += 1
    } else {
      globalStore.wrongAnswers += 1
      wrongAnswers.value += 1
    }
  }
}

function sortQuestionsAndSetup() {
  // Сортировка по seq_no
    gameQuestions.value = testData.value.data.data.questions.sort((a, b) => a.seq_no - b.seq_no)
      console.log(gameQuestions.value)
  if (typeof calculateContentAnswers === 'function') {
      calculateContentAnswers()

  }

  // Перемешивание по rangeList, если включено
    if (testData.value.data.data.body?.randomQuestions?.enableRandomQuestions) {
      const rangeList = testData.value.data.data.body.randomQuestions.rangeList
      rangeList.sort((a, b) => b.startRange - a.endRange)
      for (let i = 0; i < rangeList.length; i++) {
        const rangeLength = rangeList[i].endRange - rangeList[i].startRange + 1        
        const tempRangeList = testData.value.data.data.questions.splice((rangeList[i].startRange - 1), rangeLength)
        tempRangeList.sort(() => Math.random() - 0.5)
        tempRangeList.splice(rangeList[i].randomQuestionsAmout)
        testData.value.data.data.questions.splice((rangeList[i].startRange - 1), 0, ...tempRangeList)
      }
    }
    
    actualView.value = gameQuestions.value[step.value].body

    if (testData.value.data.data.global_style) {
      for (const key of Object.keys(testData.value.data.data.global_style)) {
        if (testData.value.data.data.global_style[key]) {
          testStyle.value[key] = testData.value.data.data.global_style[key]
        }
      }
    }

    document.title = testData.value.data.data.name

    stepHistory.value.push(gameQuestions.value[step.value].internal_id)
}

//Загрузка с бэка
const getTestData = async (iSstartAgain) => {
  const startSession = async (isPlatform) => {
    try {
      if(isPlatform){
        testData.value = await api.getUserCourseTest(route.query.group_id, route.query.division_id, route.query.course_id, route.params.id)
      } else if(!isGame.value) {
        // testData.value = await api.getTest(398)
        testData.value = await api.getTest(route.params.id)
      }
    //Сортировка
    sortQuestionsAndSetup()

    setSession(testData.value.data.data.session_id)

    startDate.value = new Date()
      sendingAnswer({
        "startDate": formatDate(startDate.value),
      })
      localStorage.setItem('startDate', startDate.value)
    } catch (error) {
      console.error(error)
    }
  }

  const startGameScenario = async () => {
    try {
      if(isGame.value) {
        testData.value = await api.getTest(route.params.id)
        sortQuestionsAndSetup()
      }
    } catch (error) {
      
    }
  }

  try {
    console.log(route.query.is_game)

    // Telegram WebApp auth → get token → set Authorization header
    console.log('=== TELEGRAM AUTH DEBUG ===')
    const tg = window && window.Telegram ? window.Telegram : undefined
    console.log('Telegram object exists:', !!tg)
    
    if (tg && tg.WebApp) {
      console.log('Telegram.WebApp exists:', !!tg.WebApp)
      console.log('initDataUnsafe exists:', !!tg.WebApp.initDataUnsafe)
      console.log('initDataUnsafe.user exists:', !!tg.WebApp.initDataUnsafe?.user)
      
      if (tg.WebApp.initDataUnsafe && tg.WebApp.initDataUnsafe.user) {
        try {
          console.log('Expanding Telegram WebApp...')
          tg.WebApp.expand && tg.WebApp.expand()
          
          const unsafe = tg.WebApp.initDataUnsafe
          console.log('Full initDataUnsafe:', unsafe)
          console.log('User data:', unsafe.user)
          
          user.value = unsafe.user || {}
          console.log('Set user.value:', user.value)

          // Формируем данные для авторизации
          authData.value.group = 'tg-test'
          authData.value.login = (unsafe.user && unsafe.user.username) ? unsafe.user.username : ''
          authData.value.name = unsafe.user ? `${unsafe.user.first_name || ''} ${unsafe.user.last_name || ''}`.trim() : ''
          authData.value.description = 'тест телеграм юзеров'
          authData.value.email = ''

          console.log('Auth data to send:', authData.value)
          console.log('Calling api.authTelegram...')
          
          const auth = await api.authTelegram(authData.value)
          console.log('Auth response:', auth)
          
          const token = auth && auth.data && auth.data.data && auth.data.data.token ? auth.data.data.token.auth_token : null
          console.log('Extracted token:', token ? 'TOKEN_EXISTS' : 'NO_TOKEN')
          
          if (token) {
            console.log('Setting token in axios headers...')
            await setToken(token)
            console.log('Token set successfully')
          } else {
            console.warn('No token received from auth response')
          }
        } catch (e) {
          console.error('Telegram auth failed:', e)
          console.error('Error details:', e.response?.data || e.message)
        }
      } else {
        console.log('No Telegram user data found - not in Telegram WebApp or no initData')
      }
    } else {
      console.log('Not in Telegram WebApp environment')
    }
    console.log('=== END TELEGRAM AUTH DEBUG ===')

    if (route.query.is_game === "true") {
    // if (true) {
      isGame.value = true
      startGameScenario()
    }
 
    if (route.query.is_platform === "true") {
      isPlatform.value = true

      // Для локального тестирования
      // const tokenn = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3MzIxNTg2NTIuNDc4MjYyLCJpYXQiOjE3MzEwNzg2NTIuNDc4MjY0LCJ1c2VybmFtZSI6InRlc3RyZXBvcnRlcjAxIiwicm9sZXMiOlsidXNlci1wYXJ0IiwicHVibGljLXRlc3RzIiwicmVwb3J0LXZpZXdlciJdfQ.fJXcpnXqoGwjzISJWBKdydEsqCBGvrk2glbxRHWSiWw'
      // await setToken(tokenn)
      // startSession(isPlatform.value)


      if(iSstartAgain) {
        if(isGame.value){
          startGameScenario()
        } else {
          startSession(isPlatform.value)
        }
      }

      window.onmessage = async function(event){

        if(event.data.type && event.data.type === 'token'){
          await setToken(event.data.token)
          startSession(isPlatform.value)
        }

      };

      // async function checkToken(token) {
      //   await setToken(token)
      // }
      
    } else if(route.query.is_game !== "true"){
      startSession(isPlatform.value)
    }
    


  } catch (error) {
    console.error(error)
  } 
}
// getTestData()

const calculateContentAnswers = () => {
      globalStore.contentAnswersCount = gameQuestions.value.reduce((count, item) => {
        const hasContentAnswers = item.body.content?.some(
          (contentItem) => contentItem.componentName === 'ContentAnswers'
        );
        return count + (hasContentAnswers ? 1 : 0);
      }, 0);
    };

//Отправка ответов на сервер

async function sendingAnswer (data) {
    if(isGame.value){
      return;
    }

    if(isPlatform.value){
      await sendUserStatistics(gameQuestions.value[step.value].id, 398, route.query.course_id, data);
    } else {
      await sendStatistics(gameQuestions.value[step.value].id, 398, data);
    }
}

const updateTimer = () => {
  totalSeconds.value++
  blockSeconds.value++
  const hours = Math.floor(totalSeconds.value / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((totalSeconds.value % 3600) / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds.value % 60).toString().padStart(2, '0');
  totalTime.value = `${hours}:${minutes}:${seconds}`;

  const bHours = Math.floor(blockSeconds.value / 3600).toString().padStart(2, '0');
  const bMinutes = Math.floor((blockSeconds.value % 3600) / 60).toString().padStart(2, '0');
  const bSeconds = (blockSeconds.value % 60).toString().padStart(2, '0');

  blockTime.value = `${bHours}:${bMinutes}:${bSeconds}`;
}

const startTimer = () => {
  if(localStorage.getItem('totalSeconds')){
    totalSeconds.value = localStorage.getItem('totalSeconds')
  }
  timerInterval.value = setInterval(updateTimer, 1000);
}

const stopTimer = () => {
  blockSeconds.value = 0
  localStorage.setItem('totalSeconds', totalSeconds.value)
  clearInterval(timerInterval.value);
}
// // Локальная загрузка JSON
// gameQuestions.value = gameDataJSON.data.data.questions
// gameQuestions.value.sort((a, b) => a.seq_no - b.seq_no)
// actualView.value = gameQuestions.value[step.value].body


// const testStyle = gameDataJSON.data.data.body.testStyle


const componentId = (componentName) => {
  console.log('Loading component:', componentName)
  return defineAsyncComponent(() => {
    console.log('Importing:', `@/components/contents/${componentName}.vue`)
    return import(`@/components/contents/${componentName}.vue`)
  })
}

const closeSession = async () => {
  const response = await api.sendUserSummary(
    testData.value.data.data.id, 
    {
      "right_answers": rightAnswers.value,
      "wrong_answers": wrongAnswers.value
    }
  )

}

const scrollToTop = () => {
  window.scrollTo(0, 0);
}

const checkClose = async (action) => {
  if (action.closeSessionPick && !isGame.value) {
    await closeSession()
  }
  if(isGame.value && action.closeSessionPick) {
    // Отправляем в следующем тике событий
    setTimeout(() => {
      try {
        window.parent.postMessage("getReward");
        console.log("getReward");
      } catch (e) {
        console.warn("Ошибка отправки сообщения:", e);
      }
    }, 0);
  }
}

const sendFeedback = async () => {
      contentFeedback.value = actualView.value.content.find(item => item.componentName === "ContentFeedback").componentData
      await sendingAnswer({
          "blockTime": blockTime.value,
          "hiddenBlock": true,
          "feedbackRating": contentFeedback.value.rating,
          "feedbackText": contentFeedback.value.feedbackText,
          "date": getDateInFormat()
          }
        )
}

//Выполнение actions
const doAction = async (action) => {
  
  scrollToTop()
  // actualView.value.numberTry = 1
  if (action.trackRepeatAnswer && actualView.value.isComplete) { // Добавить isCompleted actualView
    // Если trackRepeatAnswer: true и вопрос уже отвечен, то отправляем данные и завершаем выполнение функции

    stopTimer()
    await sendingAnswer({
      "totalTime": totalTime.value,
      "stepNumber": userStep.value,
      "internalId": action.internalId,
      "blockTime": blockTime.value
    })

    startTimer()
    // return;
  }

  if(action.clickAction === undefined || action.clickAction === true){
    userStep.value += 1
  }

  if (action.name === 'next') {
    if (step.value === gameQuestions.value.length - 1) {
      return
    }

    if (action.checkQuestion) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked && !action.actionWithWrongAnswer==true) {
        return
      }
    }
    if (isPlatform.value && !actualView.value.isComplete || !isPlatform.value) {
      const blockAnswers = actualView.value.content?.find(x => x.componentName === "ContentAnswers")
      if (blockAnswers) {
        let isRightCheck = true
        for (let i = 0; i < blockAnswers.componentData.answersList.length; i++) {
          if (blockAnswers.componentData.answersList[i].isChecked === undefined) {
            blockAnswers.componentData.answersList[i].isChecked = false
          }
          if (blockAnswers.componentData.answersList[i].isRight != blockAnswers.componentData.answersList[i].isChecked) {
            isRightCheck = false
            break
          }          
        }

        const answerTextList = blockAnswers.componentData.answersList.filter(x => x.isChecked).map(x => x.answerText)
        
        stopTimer()
        
        // if(testData.value.data.data.body.isRandomQuestions && !action.checkQuestion){

        //   await sendingAnswer(
        //     {
        //       "questionText": blockAnswers.componentData.questionText,
        //       "answers": answerTextList,
        //       "isRight": isRightCheck,
        //       "isHint": isHint.value,
        //       "numberTry": numberTry.value,
        //       "blockTime": blockTime.value,
        //       "totalTime": totalTime.value
        //     }
        //   )
        //   // numberTry.value = 1
        //   countAnswers(isRightCheck, isHint.value)
        //   isHint.value = false
        // }

        checkClose(action)
        // if (action.closeSessionPick) {
        //   await closeSession()
        // }
        startTimer()

        if(isRightCheck){
          numberTry.value = 1
        } else {
          numberTry.value += 1
        }
        // blockAnswers.componentData.isComplete = true
        actualView.value.isRight = isRightCheck
        actualView.value.isComplete = true
        step.value += 1
        actualView.value = gameQuestions.value[step.value].body
        stepHistory.value.push(gameQuestions.value[step.value].internal_id)
  
        isHint.value = false // NEW NEW
        return
        
      } else {
        stepHistory.value.push(gameQuestions.value[step.value].internal_id)
      }     
    }
    
    stopTimer()
    if(actualView.value.content?.find(item => item.componentName === "ContentFeedback")){
      sendFeedback()
    } else {
      await sendingAnswer({
          "blockTime": blockTime.value,
          "hiddenBlock": true
          }
        )
    }
    step.value += 1
    actualView.value = gameQuestions.value[step.value].body
    isHint.value = false // NEW NEW
      startTimer()
  }

  if (action.name === 'previous') {
    stopTimer()
    await sendingAnswer({
          "blockTime": blockTime.value,
          "hiddenBlock": true
          }
        )
      checkClose(action)
      startTimer()
    // if (step.value === 0) {
    //   return
    // }

    if (stepHistory.value.length <= 1) {
      return
    }

    if (action.checkQuestion) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked && !action.actionWithWrongAnswer==true) {
        return
      }
    }
    if(actualView.value.content?.find(component => component.componentName == 'ContentSections')){
       //Переход на шаг назад по списку
      step.value -= 1
      actualView.value = gameQuestions.value[step.value].body
    } else{
      //Переход назад по истории
    const questionIndex = gameQuestions.value.findIndex((x) => x.internal_id === stepHistory.value[stepHistory.value.length - 2])
    if (questionIndex === -1) {
      return
    }
    step.value = questionIndex
    actualView.value = gameQuestions.value[step.value].body
    stepHistory.value.pop()
  }
    }


  if (action.name === 'moveToStep') {

    if (action.checkQuestion) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked && !action.actionWithWrongAnswer==true) {
        return
      }
    }

    const questionIndex = gameQuestions.value.findIndex((x) => x.internal_id === Number(action.internalId))
    if (questionIndex === -1) {
      return
    }
    stopTimer()

    if(actualView.value.content?.find(item => item.componentName === "ContentFeedback")){
      sendFeedback()
    } else {
      await sendingAnswer({
          "blockTime": blockTime.value,
          "hiddenBlock": true
          }
        )
    }

    checkClose(action)
    startTimer()
    step.value = questionIndex
    actualView.value = gameQuestions.value[step.value].body
    stepHistory.value.push(gameQuestions.value[step.value].internal_id)
  }

  if (action.name === 'startAgain') {
    let iSstartAgain = true
    step.value = 0
    checkClose(action)
    getTestData(iSstartAgain)
  }

  if (action.name === 'closeModalWarning') {
    closeModalWarning()
    checkClose(action)
  }
  
  if (action.name === 'closeSession') {
    if (isPlatform.value) {
      if(actualView.value.content.find(item => item.componentName === "ContentFeedback")){
        sendFeedback()
      }
      await closeSession()
      //Закрыть фрейм (если на одном домене)
      window.parent.postMessage("closeFrame");
    }    
    if(isGame.value) {
      window.parent.postMessage("getReward");
    }
  }

  if (action.name === 'doAnswerAction') {
    doAction(answerAction.value)
  }

  // if (action.trackRepeatAnswer) {
  //     answeredQuestions[action.internalId] = true // Помечаем вопрос как отвеченный
  // }
}

const chooseAction = (action) => {
  answerAction.value = action
}




//Проверка Questions//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

const checkQuestion = async () => {
  for (let i = 0; i < actualView.value.content.length; i++) {
    
    //Проверяем ответы
    if (actualView.value.content[i].componentName === 'ContentAnswers' && !actualView.value.content[i].componentData.isComplete) {
      actualView.value.content[i].componentData.numberTry = actualView.value.content[i].componentData.numberTry? actualView.value.content[i].componentData.numberTry + 1 :1
      numberTry.value = actualView.value.content[i].componentData.numberTry

      let contentIsCheked = false
      if (actualView.value.content[i].componentData.answerCollections && actualView.value.content[i].componentData.answerCollections.length > 0) {
        contentIsCheked = await checkCollections(actualView.value.content[i].componentData) // Проверяем правильность
        await checkAnswerHints(actualView.value.content[i].componentData, contentIsCheked)  // Проверяем на подсказку
        let answerList = actualView.value.content[i].componentData.answersList.filter(x => x.isChecked).map(x => x.answerText)

          await sendingAnswer(
          {
            "questionText": actualView.value.content[i].componentData.questionText,
            "answers": answerList,
            "isRight": contentIsCheked,
            "numberTry": numberTry.value,
            "isHint": isHint.value,
          }
        )
        isHint.value = false
      }
      else {
        contentIsCheked = await checkAnswersNew(actualView.value.content[i].componentData)
        await checkAnswerHints(actualView.value.content[i].componentData, contentIsCheked)  // Проверяем на подсказку
        let answerList = actualView.value.content[i].componentData.answersList.filter(x => x.isChecked).map(x => x.answerText)

          await sendingAnswer(
          {
            "questionText": actualView.value.content[i].componentData.questionText,
            "answers": answerList,
            "isRight": contentIsCheked,
            "numberTry": numberTry.value,
            "isHint": isHint.value,
          }
        )
      }

      if(contentIsCheked){
          actualView.value.content[i].componentData.isComplete = true
        }
        countAnswers(contentIsCheked, isHint.value)
        isHint.value = false
        return contentIsCheked 
    }


    if (actualView.value.content[i].componentName === 'ContentSections' && !actualView.value.content[i].componentData.isComplete) {
      let contentIsCheked = await checkSections(actualView.value.content[i])
      actualView.value.content[i].componentData.isComplete = contentIsCheked
      if (!contentIsCheked) {
        return contentIsCheked
      }
    }

    if (actualView.value.content[i].componentName === 'ContentAcceptCheckbox') {
      console.log('ContentAcceptCheckbox found:', actualView.value.content[i])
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
      actualView.value.content[i].componentData.numberTry = actualView.value.content[i].componentData.numberTry? actualView.value.content[i].componentData.numberTry + 1 :1
      let contentIsCheked = await checkAnswers(actualView.value.content[i].componentData.answersData)
      if (!contentIsCheked) {
        await checkAnswerHints(actualView.value.content[i].componentData.answersData, contentIsCheked)
        return contentIsCheked
      }
      else{
        actualView.value.content[i].componentData.answersData.isComplete = true
      }      
    }
  }
  numberTry.value += 1
  return true
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////




const checkCollections = async (answersData) => {
  const matchList = []
  let hasWrongAnswers = false
  
  for (let i = 0; i < answersData.answerCollections.length; i++) {
    let isMatch = true
    for (let j = 0; j < answersData.answersList.length; j++) {
      if (answersData.answersList[j].isChecked && !answersData.answerCollections[i].selectedIdList.find(x=>x===answersData.answersList[j].id)) {
        isMatch = false
        break
      }
      if (!answersData.answersList[j].isChecked && answersData.answerCollections[i].selectedIdList.find(x=>x===answersData.answersList[j].id)) {
        isMatch = false
        break
      }
    }
    
    matchList.push({
      "index": i,
      "id": answersData.answerCollections[i].id,
      "isMatch": isMatch
    })
  }

  let hasWrongCollection = true
  if (matchList.find(x => x.isMatch === true)) {
    hasWrongCollection = false
  }

  let matchCount = matchList.reduce((sum, x) => sum + x.isMatch? 1 :0, 0)
  let action = ""

  if (matchCount === 0 || matchCount > 1) {
    if (answersData.warnings) {
      action = await openModalWarning(answersData.allInorrectPartlyIncorrect)
      doAction(action)
    }
    
    return false
  }

  for (let i = 0; i < matchList.length; i++) {
    
    if (matchList[i].isMatch && answersData.answerCollections[matchList[i].index].isRight) {
      if (answersData.answerCollections[matchList[i].index].useCollectionWarning) {
        if (answersData.warnings) {
          action = await openModalWarning(answersData.answerCollections[matchList[i].index].collectionWarning)
          doAction(action)
        }
        return true
      }
      else {
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allCorrect)
          doAction(action)
        }
        return true
      }
    }
    else if (matchList[i].isMatch && !answersData.answerCollections[matchList[i].index].isRight){
      if (answersData.answerCollections[matchList[i].index].useCollectionWarning) {
        if (answersData.warnings) {
          action = await openModalWarning(answersData.answerCollections[matchList[i].index].collectionWarning)
          doAction(action)
        }
      }
      else {
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allInorrectPartlyIncorrect)
          doAction(action)
        }
      }
      return false
    }
  }

}

const checkAnswersNew = async (answersData) => {
  let isAlt = false
  for (let i = 0; i < answersData.answersList.length; i++) {
    if (answersData.answersList[i].isRightAlt === true) {
      isAlt = true
      break
    }    
  }
  
  if (isAlt) {

    const withoutNotRequired = answersData.answersList.filter(x => !x.notRequired)
    const answersList1 = withoutNotRequired.map((x) => {
        return {isRight: x.isRight, isChecked: x.isChecked}
    })
    const answersList2 = withoutNotRequired.map(x => {
        return {isRight: x.isRightAlt, isChecked: x.isChecked} 
    })
    let wasAnswered1 = chekWasAnswered(answersList1)
    let wasAnswered2 = chekWasAnswered(answersList2)
    let areWrongAnswers = false

    for (let i = 0; i < withoutNotRequired.length; i++) {
      if (!withoutNotRequired[i].isRight && !withoutNotRequired[i].isRightAlt && withoutNotRequired[i].isChecked) {
        areWrongAnswers = true
        break
      }    
    }
    
    let arrayText = wasAnswered1 + wasAnswered2 + areWrongAnswers
    let action = ""
    switch (arrayText) {
      case "partnothingfalse":
      case "nothingpartfalse":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.partlyCorrect)
          doAction(action)
        }
        return false
      case "allnothingfalse":
      case "nothingallfalse":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allCorrect)
          if (action) {
            doAction(action)
          }
        }
        return true
      case "partpartfalse":
      case "partnothingtrue":
      case "nothingparttrue":
      case "partparttrue":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.partlyCorrectpartlyIncorrect)
          doAction(action)
        }
        return false
      case "partallfalse":
      case "allpartfalse":
      case "allallfalse":
      case "allnothingtrue":
      case "nothingalltrue":
      case "partalltrue":
      case "allparttrue":
      case "allalltrue":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allCorrectPartlyIncorrect)
          doAction(action)
        }
        return false
      case "nothingnothingtrue":
      case "nothingnothingfalse":
        if (answersData.warnings) {
          action = await openModalWarning(answersData.allInorrectPartlyIncorrect)
          doAction(action)
        }
        return false
      default:
        alert( "Что-то не сработало" );
    }
  }
  else {
    return checkAnswers(answersData)
  }  
}

const chekWasAnswered = (answersList) => {
  const totalCorrectAnswers = answersList.reduce(
    (total, x) => (x.isRight ? (total += 1) : total),
    0
  )
  const totalCorrectlyAnswered = answersList.reduce(
    (total, x) => (x.isChecked && x.isRight ? (total += 1) : total),
    0
  )
  if (totalCorrectlyAnswered===0) {
    return "nothing"
  }
  else if (totalCorrectAnswers===totalCorrectlyAnswered) {
    return "all"
  }
  else {
    return "part"
  }
  

}

const checkAnswers = async (answersData) => {
  
  // answersData.numberTry = answersData.numberTry? answersData.numberTry + 1 :1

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
      if (answersData.warnings) {
        let action = await openModalWarning(findCombination.combinationWarning)
        doAction(action)
      }
      return findCombination.isCorrect
    }
  }
  //2)Все верные
  if (totalCorrectAnswers === totalCorrectlyAnswered && !totalIncorrectlyAnswered) {
    if (answersData.warnings) {
      let action = await openModalWarning(answersData.allCorrect)
      if (action) {
        doAction(action)
      }
    }
    return true
  }
  //3)Все неверные/часть неверных !
  if (totalCorrectlyAnswered === 0) {
    if (answersData.warnings) {
      let action = await openModalWarning(
        answersData.allInorrectPartlyIncorrect
      )
      doAction(action)
    }
    return false
  }
  //4)Часть верных
  if (totalCorrectlyAnswered < totalCorrectAnswers && totalIncorrectlyAnswered === 0) {
    if (answersData.warnings) {
      let action = await openModalWarning(answersData.partlyCorrect)
      doAction(action)
    }
    return false
  }
  //5)Часть верных + неверные !
  if (totalCorrectlyAnswered < totalCorrectAnswers && totalIncorrectlyAnswered > 0) {
    if (answersData.warnings) {
      let action = await openModalWarning(
        answersData.partlyCorrectpartlyIncorrect
      )
      doAction(action)
    }
    return false
  }
  //6)Все верные + неверные
  if (totalCorrectAnswers === totalCorrectlyAnswered && totalIncorrectlyAnswered > 0) {
    if (answersData.warnings) {
      let action = await openModalWarning(
        answersData.allCorrectPartlyIncorrect
      )
      doAction(action)
    }
    return false
  }  
}

//Проверить на подсказки
const checkAnswerHints = async (answersData, isRight) => {
    if (answersData.hints && (answersData.numberTry >= answersData.totalHints)) {
    isHint.value = true
    let modalAction = {}
    if(!isRight) {
      modalAction = await openModalWarning(answersData.hintWarning)
    }
    //--
    // if (answersData.useModalHint && !isRight) {
      if (!isRight) {
        // modalHintData.value.answerCollection = answersData.
        const answerCollectionsShort = []

        if(answersData.answerCollections){
          for (let i = 0; i < answersData.answerCollections.length; i++) {
            if (answersData.answerCollections[i].isRight) {
              const selectedAnswers = answersData.answersList.filter((x)=> answersData.answerCollections[i].selectedIdList.find(y => y === x.id))
              answerCollectionsShort.push(
                {
                  "collectionName": answersData.answerCollections[i].name,
                  "selectedAnswers": selectedAnswers            
                }
              )
            }        
          }
      } else {
        const selectedAnswers = answersData.answersList.filter((x)=> x.isRight)
        answerCollectionsShort.push(
              {
                "collectionName": 'Верные ответы:',
                "selectedAnswers": selectedAnswers            
              }
            )
      }
        

      modalHintData.value.answerCollections = answerCollectionsShort
      modalHintData.value.modalHintDescription = answersData.modalHintDescription
      modalHintVisible.value = true
    }
      //---

    if (modalAction) {
      doAction(modalAction)
    }

    // if (!answersData.useModalHint) {
    //   answersData.answersList = answersData.answersList.map(x => ({...x, isChecked: x.isRight}))
    //   answersData.isComplete = true
    // }
    if(answersData.totalHints == answersData.numberTry){
      isHint.value = false
    }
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

const openModalWarning = async (warningData, dontClose) => {
  modalWarningData.value = warningData
  showModalWarning.value = true
  
  if (warningData.showTime) {
    if(warningData.showTime < 30){
      warningData.showTime = warningData.showTime*1000
    }
    if (!dontClose) {
      await sleep(warningData.showTime)
      return { name: 'closeModalWarning' }
    }
  }
  else {
    if (!dontClose) {
      await sleep(1000)
      return { name: 'closeModalWarning' }
    }
  }
}
const closeModalWarning = () => {
  modalWarningData.value = { text: '', color: '', image: '', buttons: [] }
  showModalWarning.value = false
}

const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const calculateTime = () => {
  const currentDate = new Date()
  const passedTime = currentDate - startDate.value

  const secondsDifference = Math.floor(passedTime / 1000);

  const hours = Math.floor(secondsDifference / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((secondsDifference % 3600) / 60).toString().padStart(2, '0');
  const seconds = (secondsDifference % 60).toString().padStart(2, '0');

  const formattedPassedTime = `${hours}:${minutes}:${seconds}`;

  return formattedPassedTime
}

function formatDate (inputDate) {
  const dateObject = new Date(inputDate);

  const day = dateObject.getDate().toString().padStart(2, '0');
  const month = (dateObject.getMonth() + 1).toString().padStart(2, '0'); // Месяцы в JavaScript начинаются с 0
  const year = dateObject.getFullYear();
  const hours = dateObject.getHours().toString().padStart(2, '0');
  const minutes = dateObject.getMinutes().toString().padStart(2, '0');
  const seconds = dateObject.getSeconds().toString().padStart(2, '0');

  return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
}

const getDateInFormat = () => {
  let currentDate = new Date();
  let day = currentDate.getDate().toString().padStart(2, '0');
  let month = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // +1 потому что месяцы начинаются с 0
  let year = currentDate.getFullYear();
  return `${day}.${month}.${year}`;
};

const closeModalHint = () => {
  modalHintVisible.value = false
}

// const shuffleAnswers = () => {
//   if (componentData.answersList) {
//     for (let i = componentData.answersList.length - 1; i > 0; i--) {
//       const j = Math.floor(Math.random() * (i + 1));
//       [componentData.answersList[i], componentData.answersList[j]] = [componentData.answersList[j], componentData.answersList[i]];
//     }
//   }
// }



onMounted(() => {
  // shuffleAnswers();
  getTestData()
  startTimer()
})

</script>

<style>

.game-container {
  display: flex;
  justify-content: center;
  background-color: v-bind("testStyle.windowBackgroundColor");
  width: 80%;
  max-height: 90%;
  min-height: 50%;
  /* padding-top: 40px;
  padding-bottom: 40px; */
  box-sizing: border-box;
  overflow-y: auto;
  border: 2px solid #00ADD9;
  border-radius: 10px;
  /* border-color: v-bind("testStyle.windowBorderColor"); */
}

.result-container{
  width: 48%;
}

.game-content {
  display: flex;
  flex-direction: row; /* Горизонтальное расположение для основного контейнера */
  width: 100%;
  height: 95%;
  overflow-y: auto;
  justify-content: center;
}

.content-images-wrapper {
  width: 50%;
  flex: 0 0 auto; /* Не растягивать */
  margin-right: 20px; /* Отступ между изображениями и остальными компонентами */
}

.other-components-wrapper {
  display: flex;
  flex-direction: column;
  /* width: 50%; */
  width: 100%;
  justify-content: center;
  min-height: 60vh;
  padding-right: 1vw;
  padding-left: 1vw;
}

.question-info{
  margin-top: 5vh;
  font-family: "Inter", sans-serif;
  font-size: 24px;
  margin-left: auto;
  margin-right: auto;
}




.game-wrapper{
  background: v-bind("urlBackgroundImage");

  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
}

/* Для второй страницы */
.game-container-step-1{
  display: flex;
  justify-content: center;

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

.game-content-step-1{
  display: flex;
  flex-direction: column;

  width: 90%;
  height: 95%;
  overflow-y: auto;
}

/* .game-container{
  display: flex;
  justify-content: center;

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
} */

/* .game-content{
  display: flex;
  flex-direction: column;

  width: 90%;
  height: 95%;
  overflow-y: auto;
} */

@media screen and (max-width: 1300px){
  .game-container {
    width: 88%;
    max-height: 92%;
  }
}

@media screen and (max-width: 768px){
  .chat-wrapper{
    overscroll-behavior: contain;
    touch-action: none;
    height: 100dvh;
  }
}

@media screen and (max-width: 480px){
.game-wrapper{
  overscroll-behavior: contain;
  touch-action: none;
  height: 100dvh;
}

.game-container{
  overscroll-behavior: contain;
  touch-action: none;
  width: 100%;
  min-height: 100%;
  max-height: 100%;
  /* padding-top: 10px; */
  padding-bottom: 10px;
  border-radius: 0px;
  box-sizing: border-box;
  overflow-y: auto;
  
  padding-bottom: 0;
  border: 0;
}
.game-content{
  width: 100%;
  /* padding-right: 2.5%;
  padding-left: 2.5%; */
  height: auto;
  min-height: 100%;
  flex-direction: column;
}

  .other-components-wrapper {
    flex-direction: column; /* Убедимся, что все элементы в столбец */
    width: 99vw;
    margin: 0;
    padding: 0;
    align-items: center;
    height: auto;
    min-height: 40vh;
  }
  .content-images-wrapper {
    height: auto;
    flex-direction: column; /* Убедимся, что все элементы в столбец */
    width: 99vw;
    margin: 0;
    padding: 0;
    align-items: center;
  }

}
</style>
