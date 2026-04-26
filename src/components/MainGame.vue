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

  <Teleport to="body">
    <div
      v-if="showDevStepPicker"
      class="dev-step-picker-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Выбор шага для тестирования"
      @click.self="closeDevStepPicker"
    >
      <div class="dev-step-picker-dialog">
        <div class="dev-step-picker-header">
          <span class="dev-step-picker-title">Шаги (тест)</span>
          <button type="button" class="dev-step-picker-close" @click="closeDevStepPicker">×</button>
        </div>
        <p class="dev-step-picker-hint">Сочетание: удерживайте <kbd>Q</kbd> и <kbd>W</kbd>, затем нажмите <kbd>E</kbd>. Закрыть: <kbd>Esc</kbd> или клик вне окна.</p>
        <ul class="dev-step-picker-list">
          <li
            v-for="(q, index) in (gameQuestions || [])"
            :key="q.internal_id ?? index"
            :class="{
              'dev-step-picker-item--current': index === step,
              'dev-step-picker-item--corridor': isDevStepCorridor(q)
            }"
          >
            <button
              type="button"
              class="dev-step-picker-item"
              @click="goToDevStep(q.internal_id)"
            >
              <span class="dev-step-picker-seq">{{ q.seq_no ?? index + 1 }}</span>
              <span class="dev-step-picker-name">{{ q.body?.name || 'Без названия' }}</span>
              <span class="dev-step-picker-meta">internal_id: {{ q.internal_id }}</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </Teleport>

  <div
    v-if="actualView&&gameQuestions[step].question_type_id!==5"
    class="game-wrapper"
    :class="{ 'game-wrapper--corridor-fullscreen': isCorridorFullscreenLayout }"
    :style="gameWrapperStyle"
  >
    <div
      class="game-container"
      :class="{ 'game-container--corridor-fullscreen': isCorridorFullscreenLayout }"
    >
      <div
        v-if="actualView.content"
        class="game-content"
        :class="{ 'game-content--corridor-fullscreen': isCorridorFullscreenLayout }"
      >
        <template v-for="content in actualView.content" :key="`${step}-${content.id}`">
          <component
            :is="componentId(content.componentName)"
            :testStyle="testStyle"
            :literatureParams="literatureParams"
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
  

</template>

<script setup>
import { ref, defineAsyncComponent, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/api'
import axios from 'axios'
// import telegramService from '@/Services/telegramService'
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
const literatureParams = ref()

const user = ref({})
const authData = ref({})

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

const stepBackgroundImageUrl = computed(() => {
  const bg = actualView.value?.stepBackgroundImage
  if (!bg) return ''
  if (typeof bg === 'string') return bg.trim()
  if (typeof bg === 'object' && typeof bg.imageURL === 'string') return bg.imageURL.trim()
  return ''
})

const toCssBackgroundUrl = (rawUrl) => {
  if (!rawUrl) return ''
  const safeUrl = encodeURI(String(rawUrl)).replace(/"/g, '\\"')
  return `url("${safeUrl}")`
}

const urlBackgroundImage = computed(() => {
  const stepBg = stepBackgroundImageUrl.value
  if (stepBg) return toCssBackgroundUrl(stepBg)
  return toCssBackgroundUrl(testStyle.value.backgroundImage)
})

const stepBackgroundImageOpacity = computed(() => {
  const rawOpacity = Number(actualView.value?.stepBackgroundImageOpacity)
  if (!Number.isFinite(rawOpacity)) return 0
  return Math.max(0, Math.min(100, Math.round(rawOpacity)))
})

const gameWrapperStyle = computed(() => {
  const stepBg = stepBackgroundImageUrl.value
  const fallbackBg = urlBackgroundImage.value
  if (!stepBg) {
    return {
      backgroundColor: '#ffffff',
      backgroundImage: fallbackBg
    }
  }
  // 0% = фон непрозрачный (картинка полностью видна), 100% = фон полностью прозрачный.
  const overlayOpacity = stepBackgroundImageOpacity.value / 100
  const overlay = `linear-gradient(rgba(255,255,255,${overlayOpacity}), rgba(255,255,255,${overlayOpacity}))`
  return {
    backgroundColor: '#ffffff',
    backgroundImage: `${overlay}, ${toCssBackgroundUrl(stepBg)}`
  }
})

/** Шаг с коридором: без «окна» game-container, картинка на весь экран (остальные блоки шага — сверху/снизу) */
const isCorridorFullscreenLayout = computed(() => {
  const content = actualView.value?.content
  if (!Array.isArray(content) || !content.length) return false
  return content.some((item) => item?.componentName === 'ContentCorridor')
})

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


/**
 * Блок картинок сразу перед лабораторным/инструментальным бланком переносим внутрь ContentLabReport (один визуальный документ).
 */
function mergeContentImagesIntoLabReportContent(content) {
  if (!Array.isArray(content)) return
  let i = 0
  while (i < content.length - 1) {
    const prev = content[i]
    const next = content[i + 1]
    if (
      prev?.componentName === 'ContentImages' &&
      next?.componentName === 'ContentLabReport' &&
      Array.isArray(prev.componentData?.imagesList) &&
      prev.componentData.imagesList.length > 0
    ) {
      if (!next.componentData || typeof next.componentData !== 'object') {
        next.componentData = {}
      }
      next.componentData.imagesList = [...prev.componentData.imagesList]
      next.componentData.reportImagesClickEnlarge = prev.componentData.clickEnlarge === true
      next.componentData.reportImagesWidthPercent = prev.componentData.imagesWidthPercent
      next.componentData.reportImagesWidthPercentSmall = prev.componentData.imagesWidthPercentSmall
      next.componentData.reportImagesWidthPercentMobile = prev.componentData.imagesWidthPercentMobile
      content.splice(i, 1)
    } else {
      i += 1
    }
  }
}

function mergeContentImagesIntoLabReportForAllQuestions(questions) {
  if (!Array.isArray(questions)) return
  for (const question of questions) {
    if (question?.body?.content) {
      mergeContentImagesIntoLabReportContent(question.body.content)
    }
  }
}

function sortQuestionsAndSetup() {
  gameQuestions.value = testData.value.data.data.questions.sort((a, b) => a.seq_no - b.seq_no)
 
  if (typeof calculateContentAnswers === 'function') {
    calculateContentAnswers()
  }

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

  mergeContentImagesIntoLabReportForAllQuestions(gameQuestions.value)
  
  actualView.value = gameQuestions.value[step.value].body

  if (testData.value.data.data.global_style) {
    for (const key of Object.keys(testData.value.data.data.global_style)) {
      if (testData.value.data.data.global_style[key]) {
        testStyle.value[key] = testData.value.data.data.global_style[key]
      }
    }
  }

  if (
    testData.value.data.data.body.literatureParameters &&
    testData.value.data.data.body.literatureParameters.showLiteratureReferences
  ) {
    literatureParams.value = testData.value.data.data.body.literatureParameters;
  }
}

//Загрузка с бэка
const getTestData = async (iSstartAgain) => {

  const startSession = async (isPlatform) => {
    try {
      if(isPlatform){
        testData.value = await api.getUserCourseTest(route.query.group_id, route.query.division_id, route.query.course_id, route.params.id)
      } else if(!isGame.value) {
        if(axios.defaults.headers.common['Authorization']) {
          testData.value = await api.getUserTest(route.params.id, 25)
        } else {
          testData.value = await api.getTest(route.params.id)
        }
      } else if(isGame.value) {
        testData.value = await api.getTest(route.params.id)
      }
    //Сортировка
    sortQuestionsAndSetup()

  

  

  document.title = testData.value.data.data.name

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

try {
  if (route.query.is_game === "true") {
    isGame.value = true
  }

  if (route.query.is_platform === "true") {
    isPlatform.value = true

    // Для локального тестирования
    // const tokenn = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3MzIxNTg2NTIuNDc4MjYyLCJpYXQiOjE3MzEwNzg2NTIuNDc4MjY0LCJ1c2VybmFtZSI6InRlc3RyZXBvcnRlcjAxIiwicm9sZXMiOlsidXNlci1wYXJ0IiwicHVibGljLXRlc3RzIiwicmVwb3J0LXZpZXdlciJdfQ.fJXcpnXqoGwjzISJWBKdydEsqCBGvrk2glbxRHWSiWw'
    // await setToken(tokenn)
    // startSession(isPlatform.value)


    if(iSstartAgain) {
      startSession(isPlatform.value)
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
    
  } else {
    startSession(isPlatform.value)
  }
  


} catch (error) {
  console.error(error)
}
}


const calculateContentAnswers = () => {
      globalStore.contentAnswersCount = gameQuestions.value.reduce((count, item) => {
        const hasContentAnswers = item.body.content?.some(
          (contentItem) => contentItem.componentName === 'ContentAnswers'
        );
        return count + (hasContentAnswers ? 1 : 0);
      }, 0);
    };

async function sendingAnswer (data) {
  // if(isGame.value) return
  if(isPlatform.value){
    await sendUserStatistics(gameQuestions.value[step.value].id, route.params.id, route.query.course_id, data);
  } else {
    await sendStatistics(gameQuestions.value[step.value].id, route.params.id, data);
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






const componentId = (componentName) => {
  return defineAsyncComponent(() => import(`@/components/contents/${componentName}.vue`))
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

    setTimeout(() => {
      try {
        window.parent.postMessage("getReward");

      } catch (e) {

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


const doAction = async (action) => {
  scrollToTop()
  if (action.trackRepeatAnswer && actualView.value.isComplete) {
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

    if (action.checkQuestion && !action.devTestNext) {
      let stepChecked = true
      stepChecked = await checkQuestion()
      if (!stepChecked && !action.actionWithWrongAnswer==true) {
        return
      }
    }
    if (!action.devTestNext && (isPlatform.value && !actualView.value.isComplete || !isPlatform.value)) {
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

    if (actualView.value.content[i].componentName === 'ContentCorridor' && !actualView.value.content[i].componentData.isComplete) {
      const corridorData = actualView.value.content[i].componentData
      let contentIsCheked = true
      if (corridorData.markCompletedDoors) {
        const doors = Array.isArray(corridorData.doors) ? corridorData.doors : []
        contentIsCheked = doors.length > 0 && doors.every((door) => door?.isComplete === true)
      }
      corridorData.isComplete = contentIsCheked
      if (!contentIsCheked) {
        return contentIsCheked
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

/** Тестовый переход по шагам: Q+W+E (удерживать Q и W, затем E) — не срабатывает в полях ввода */
const showDevStepPicker = ref(false)
const devChordKeysHeld = new Set()

const isEditableTarget = (target) => {
  if (!target || typeof target !== 'object') return false
  const el = target.closest?.('input, textarea, select, [contenteditable="true"]')
  return !!el
}

const closeDevStepPicker = () => {
  showDevStepPicker.value = false
}

const openDevStepPicker = () => {
  if (!Array.isArray(gameQuestions.value) || !gameQuestions.value.length) return
  if (!actualView.value) return
  showDevStepPicker.value = true
}

const goToDevNextByJson = async () => {
  if (!actualView.value) return
  // QW+D: только линейный «next» без проверок (галочки, ответы, коридор и т.д.) — для тестирования.
  // Обычный проход по кнопкам по-прежнему вызывает doAction без devTestNext.
  await doAction({
    name: 'next',
    checkQuestion: false,
    devTestNext: true
  })
}

const onDevChordKeydown = (e) => {
  if (e.repeat) return
  if (isEditableTarget(e.target)) return
  const code = e.code
  if (code === 'Escape' && showDevStepPicker.value) {
    e.preventDefault()
    closeDevStepPicker()
    return
  }
  if (code !== 'KeyQ' && code !== 'KeyW' && code !== 'KeyE' && code !== 'KeyD') return
  devChordKeysHeld.add(code)
  if (code === 'KeyE' && devChordKeysHeld.has('KeyQ') && devChordKeysHeld.has('KeyW')) {
    e.preventDefault()
    openDevStepPicker()
  }
  if (code === 'KeyD' && devChordKeysHeld.has('KeyQ') && devChordKeysHeld.has('KeyW')) {
    e.preventDefault()
    goToDevNextByJson()
  }
}

const onDevChordKeyup = (e) => {
  const code = e.code
  if (code === 'KeyQ' || code === 'KeyW' || code === 'KeyE' || code === 'KeyD') {
    devChordKeysHeld.delete(code)
  }
}

const goToDevStep = async (internalId) => {
  const id = Number(internalId)
  if (!Number.isFinite(id)) return
  const questionIndex = gameQuestions.value.findIndex((x) => x.internal_id === id)
  if (questionIndex === -1) return
  closeDevStepPicker()
  if (questionIndex === step.value) return
  await doAction({
    name: 'moveToStep',
    internalId: id,
    checkQuestion: false,
    clickAction: false
  })
}

const isDevStepCorridor = (question) => {
  const content = question?.body?.content
  if (!Array.isArray(content)) return false
  return content.some((item) => item?.componentName === 'ContentCorridor')
}

// const shuffleAnswers = () => {
//   if (componentData.answersList) {
//     for (let i = componentData.answersList.length - 1; i > 0; i--) {
//       const j = Math.floor(Math.random() * (i + 1));
//       [componentData.answersList[i], componentData.answersList[j]] = [componentData.answersList[j], componentData.answersList[i]];
//     }
//   }
// }

// const initTelegram = () => {
//   let tg = window.Telegram;
//   if (tg != undefined) {
//     tg.WebApp.expand();
//     if (tg.WebApp != undefined && tg.WebApp.initData != undefined) {

//       let unsafe = tg.WebApp.initDataUnsafe;
//       if (!unsafe) {

//         return;
//       }
//       user.value = unsafe.user;

//       tg.WebApp.backgroundColor = "#3d3d3d";
//       tg.WebApp.headerColor = "#212121";
//     }
//   }

// }


onMounted(() => {
  // shuffleAnswers();
  getTestData()
  startTimer()
  // initTelegram()
  window.addEventListener('keydown', onDevChordKeydown, true)
  window.addEventListener('keyup', onDevChordKeyup, true)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onDevChordKeydown, true)
  window.removeEventListener('keyup', onDevChordKeyup, true)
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
  padding: 40px;
  box-sizing: border-box;
  overflow-y: auto;
  border: 2px solid #00ADD9;
  border-radius: 10px;

}

.result-container{
  width: 48%;
}

.game-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 95%;
  justify-content: center;
}

.content-images-wrapper {
  width: 50%;
  flex: 0 0 auto;
  margin-right: 20px;
}

.other-components-wrapper {
  display: flex;
  flex-direction: column;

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
  background-image: v-bind("urlBackgroundImage");
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center center;

  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
}

/* Шаг с коридором — без рамки и полей, область игры на весь viewport, картинка коридора заполняет оставшееся место */
.game-wrapper--corridor-fullscreen {
  align-items: stretch;
  justify-content: stretch;
  padding: 0;
}

.game-wrapper--corridor-fullscreen .game-container--corridor-fullscreen {
  width: 100%;
  max-width: 100%;
  max-height: 100%;
  min-height: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 0;
  overflow: hidden;
  box-sizing: border-box;
}

.game-wrapper--corridor-fullscreen .game-content--corridor-fullscreen {
  width: 100%;
  max-width: 100%;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  flex: 1;
  margin: 0;
  padding: 0;
  overflow: hidden;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.game-wrapper--corridor-fullscreen .game-content--corridor-fullscreen > *:not(.content-corridor) {
  flex: 0 0 auto;
}

.game-wrapper--corridor-fullscreen .content-corridor {
  width: 100%;
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.game-wrapper--corridor-fullscreen .corridor-image-wrap {
  flex: 1;
  width: 100%;
  min-height: 0;
  height: 100%;
}

.game-wrapper--corridor-fullscreen .corridor-image {
  width: 100%;
  height: 100%;
  object-fit: fill;
}




@media screen and (max-width: 1300px){
  .game-container {
    width: 88%;
    max-height: 92%;
  }
  .game-wrapper--corridor-fullscreen .game-container--corridor-fullscreen {
    width: 100%;
    max-height: 100%;
  }
}

@media screen and (max-width: 768px){
  .chat-wrapper{
    overscroll-behavior: contain;
    touch-action: none;
    height: 100dvh;
    overflow: hidden;
  }
}

/* Модалка выбора шага (Q+W+E) — только для тестирования */
.dev-step-picker-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
}

.dev-step-picker-dialog {
  width: min(520px, 100%);
  max-height: min(80vh, 640px);
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dev-step-picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.dev-step-picker-title {
  font-family: Montserrat, sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #0f3a62;
}

.dev-step-picker-close {
  border: none;
  background: transparent;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
  color: #64748b;
  padding: 0 4px;
}

.dev-step-picker-close:hover {
  color: #0f172a;
}

.dev-step-picker-hint {
  margin: 0;
  padding: 10px 16px;
  font-size: 13px;
  color: #475569;
  background: #f8fafc;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.dev-step-picker-hint kbd {
  font-family: ui-monospace, monospace;
  font-size: 12px;
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid #cbd5e1;
  background: #fff;
}

.dev-step-picker-list {
  list-style: none;
  margin: 0;
  padding: 8px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}

.dev-step-picker-item {
  width: 100%;
  text-align: left;
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  column-gap: 12px;
  row-gap: 2px;
  padding: 10px 12px;
  margin: 0 0 6px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  font-family: Inter, sans-serif;
}

.dev-step-picker-item:hover {
  border-color: #00add9;
  background: #f0f9ff;
}

.dev-step-picker-seq {
  grid-row: 1 / span 2;
  align-self: center;
  font-weight: 700;
  color: #00add9;
  min-width: 2ch;
}

.dev-step-picker-name {
  font-size: 15px;
  color: #0f172a;
}

.dev-step-picker-meta {
  font-size: 12px;
  color: #64748b;
}

.dev-step-picker-item--current .dev-step-picker-item {
  border-color: #0f3a62;
  background: #eff6ff;
}

.dev-step-picker-item--corridor .dev-step-picker-item {
  border-color: #f2cf3a;
  background: #fff7cc;
}

.dev-step-picker-item--corridor .dev-step-picker-seq {
  color: #a36d00;
}

.dev-step-picker-item--current.dev-step-picker-item--corridor .dev-step-picker-item {
  border-color: #d3ac00;
  background: #ffe98a;
}

@media screen and (max-width: 480px){
html, body {
  overflow: auto !important;
  position: static !important;
  min-height: 100dvh !important;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
}

#app {
  overflow: visible !important;
  position: relative !important;
  min-height: 100dvh !important;
  width: 100% !important;
}

.game-wrapper{
  overscroll-behavior: none;
  touch-action: pan-y;
  height: 100dvh;
  min-height: 100dvh;
  overflow: hidden;
  position: relative;
  width: 100vw;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  box-sizing: border-box;
}

.game-container{
  display: flex;
  justify-content: center;

  background-color: v-bind("testStyle.windowBackgroundColor");

  width: 92%;
  height: auto;
  /* Один скролл-контейнер: короткий контент центрируется, длинный прокручивается. */
  max-height: calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  min-height: auto;
  padding-right: 0;
  padding-left: 0;

  box-sizing: border-box;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;

  border: 1px solid #FFFFFF;
  border-color: v-bind("testStyle.windowBorderColor");
  
  margin: 0;
  border-radius: 0px;
  box-sizing: border-box;
  overflow-x: hidden;
  position: relative;
  padding-bottom: 16px;
}

  .game-wrapper--corridor-fullscreen .game-container--corridor-fullscreen {
    width: 100%;
    max-height: 100dvh;
    min-height: 100dvh;
    height: 100dvh;
  }
.game-content{

  display: flex;
  flex-direction: column;

  width: 90%;
  height: auto;
  min-height: auto;
  overflow-y: visible;
  padding: 0;
  margin: 0;
  box-sizing: border-box;
  overflow-x: hidden;
  justify-content: flex-start;
  padding-bottom: 16px;
}

  .game-wrapper--corridor-fullscreen .game-content--corridor-fullscreen {
    overflow-y: auto;
    overflow-x: hidden;
  }

  .other-components-wrapper {
    flex-direction: column;
    width: 100%;
    margin: 0;
    padding: 0;
    align-items: center;
    height: auto;
    box-sizing: border-box;
    overflow-y: visible;
  }
  .content-images-wrapper {
    height: auto;
    flex-direction: column;
    width: 100%;
    margin: 0;
    padding: 0;
    align-items: center;
    box-sizing: border-box;
    overflow-y: visible;
  }
  
  .result-container {
    width: 100%;
    height: auto;
    min-height: auto;
    overflow-y: visible;
  }

}
</style>
