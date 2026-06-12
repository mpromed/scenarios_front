<template>
<div class="chat-container">
  <div class="chat-main">
    <div class="chat-message-window"
      
    >
      <chatMessages
        v-if="messageList.length > 0"
        :messageList = "chatData.messageList"
        :needScrollMessageList = "needScrollMessageList"
        :chatStyles = "chatData.chatStyles"
        @offNeedScroll = offNeedScroll($event)
        >
      </chatMessages>
        
    </div>
    <div class="chat-question-window">
        <chatSelections
          v-if="nodeDataList.length>0"
          :selectionQuestion = nodeDataList[nodeNumber].selectionQuestion
          :selectionList = "nodeDataList[nodeNumber].selectionList"
          :chatStyles = "chatData.chatStyles"
          :windowWidth = "windowWidth"
          :largeMobileChatSpace = "largeMobileChatSpace"
          :isEnd = "chatData.isEnd"
          :showButtonRestartChat = "chatData.showButtonRestartChat"
          @clickSelect = clickSelect($event)
          @toggleMobileChatSpace = toggleMobileChatSpace()
          @restartChat = restartChat()
        >
        </chatSelections>
    </div>
  </div>

  <div v-if="props.chatData.isEnd === true || windowWidth > 768" class="chat-footer">
    <button
      v-if="chatData.showButtonPrevious"
      class="chat-button chat-button-left"
      @click="clickPrevious"
    >
      Назад
    </button>
    <button 
      v-if="chatData.showButtonNext"
      class="chat-button"
      :class="[{'disable-button': !props.chatData.isEnd}]"
      @click="clickNext"
    >
      <!-- Далее -->
      {{  newDataButtonNext? newDataButtonNext.name : chatData.buttonNext.name}}
    </button>
  </div>
</div>

<chatActionPopUp
  v-if="showPopUp"
  :popUpText = "popUpText"
  :popUpButtonText = "popUpButtonText"
  :chatStyles = "chatData.chatStyles"
  @closePopup = closePopup()
/>

</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import chatSelections from '@/components/chat/chatSelections.vue'
import chatMessages from '@/components/chat/chatMessages.vue'
import chatActionPopUp from '@/components/chat/chatActionPopUp.vue'

const props = defineProps(["chatData", "testStyle"])
const emit = defineEmits(["action"])

const nodeDataList = ref(props.chatData.nodeDataList)

const firstOpening = true
const showPopUp = ref(false)
const popUpText = ref("")
const popUpButtonText = ref("")

if (props.chatData.nodeNumber===undefined) {
  // Создаем nodeNumber
  props.chatData.nodeNumber = 0
}
const nodeNumber = ref(props.chatData.nodeNumber)

// const nodeDataList = ref([
//   {
//     "id": 1,
//     "seqNo": 1,
//     "name": "node5",
//     "selectionQuestion": "Выберите вариант",
//     "startingActions": [
//       {"id": 1,
//         "seqNo": 1,
//         "actionType": "message",
//         "actionItemData": {
//           "text": "some text 111",
//           "speakerNumber": 1
//         }
//       },
//       {"id": 1,
//         "seqNo": 1,
//         "actionType": "message",
//         "actionItemData": {
//           "text": "some text 555",
//           "speakerNumber": 2
//         }
//       },
//       {"id": 2,
//         "seqNo": 2,
//         "actionType": "popUp",
//         "actionItemData": {
//           "text": "some text 111",
//           "speakerNumber": 1
//         }
//       },
//       {"id": 1,
//         "seqNo": 1,
//         "actionType": "message",
//         "actionItemData": {
//           "text": "some text 53456436 fdgjkl etojfdg  fdhfdh kjkljklj dsfiojoief esfiuijkl dsfjklm,mef ",
//           "speakerNumber": 3
//         }
//       },
//       {"id": 2,
//         "seqNo": 3,
//         "actionType": "moveTo",
//         "actionItemData": {
//           "nodeId": 2,
//         }
//       }
//     ],
//     "selectionList": [
//       {
//         "id": 1,
//         "seqNo": 1,
//         "selectionName": "Выбор 1",
//         "selectActions": [
//           {"id": 1,
//             "secNo": 1,
//             "actionType": "message",
//             "actionItemData": {
//               "text": "some text",
//               "speakerNumber": 1
//             }
//           },
//           {"id": 2,
//             "seqNo": 2,
//             "actionType": "popUp",
//             "actionItemData": {
//               "text": "some text",
//               "speakerNumber": 2
//             }
//           }
//         ]
//       },
//       {
//         "id": 1,
//         "seqNo": 1,
//         "selectionName": "Выбор 2",
//         "selectActions": [
//           {"id": 1,
//             "secNo": 1,
//             "actionType": "message",
//             "actionItemData": {
//               "text": "some text",
//               "speakerNumber": 1
//             }
//           },
//           {"id": 2,
//             "seqNo": 2,
//             "actionType": "popUp",
//             "actionItemData": {
//               "text": "some text",
//               "speakerNumber": 2
//             }
//           }
//         ]
//       }
//     ]    
//   },
//   {
//     "id": 2,
//     "name": "node7",
//     "selectionQuestion": "Выберите вариант",
//     "startingActions": [
//       {"id": 1,
//         "seqNo": 1,
//         "actionType": "message",
//         "actionItemData": {
//           "text": "some text",
//           "speakerNumber": 1
//         }
//       },
//       {"id": 2,
//         "seqNo": 1,
//         "actionType": "popUp",
//         "actionItemData": {
//           "text": "some text",
//           "speakerNumber": 1
//         }
//       }
//     ],
//     "selectionList": [
//       {
//         "id": 1,
//         "seqNo": 1,
//         "selectionName": "Выбор 8",
//         "selectActions": [
//           {"id": 1,
//             "secNo": 1,
//             "actionType": "message",
//             "actionItemData": {
//               "text": "some text",
//               "speakerNumber": 1
//             }
//           },
//           {"id": 2,
//             "seqNo": 2,
//             "actionType": "popUp",
//             "actionItemData": {
//               "text": "some text",
//               "speakerNumber": 2
//             }
//           }
//         ]
//       },
//       {
//         "id": 1,
//         "seqNo": 1,
//         "selectionName": "Выбор 7",
//         "selectActions": [
//           {"id": 1,
//             "secNo": 1,
//             "actionType": "message",
//             "actionItemData": {
//               "text": "some text",
//               "speakerNumber": 1
//             }
//           },
//           {"id": 2,
//             "seqNo": 2,
//             "actionType": "popUp",
//             "actionItemData": {
//               "text": "some text",
//               "speakerNumber": 2
//             }
//           }
//         ]
//       }
//     ] 
//   }
// ])

if (!props.chatData.messageList) {
  props.chatData.messageList = []
}
const messageList = ref(props.chatData.messageList)
const needScrollMessageList = ref(false)
const actionStack = ref([])
const chatStyles = ref({})

const windowWidth = ref(window.innerWidth)
const largeMobileChatSpace = ref(false)
const newDataButtonNext = ref("")

//Установка стиля из 
let urlBackgroundChatImage = ""

if (props.chatData.chatStyles.backgroundChatImage) {
  urlBackgroundChatImage = computed(() => `url(${props.chatData.chatStyles.backgroundChatImage})`)
}
else {
  urlBackgroundChatImage = computed(() => `url(${props.testStyle.backgroundImage})`)
}
const buttonColorChat = computed(() => `${props.testStyle.buttonColor}`)
const borderButtonColorChat = computed(() => `${props.testStyle.borderButtonColor}`)
const buttonTextColorChat = computed(() => `${props.testStyle.buttonTextColor}`)

// if (props.testStyle.chat?.backgroundChatImage) {
//   urlBackgroundChatImage = computed(() => `url(${props.testStyle.chat.backgroundChatImage})`)
// }
// else {
//   urlBackgroundChatImage = computed(() => `url(${props.testStyle.backgroundImage})`)
// }
// const buttonColorChat = computed(() => `${props.testStyle.buttonColor}`)
// const borderButtonColorChat = computed(() => `${props.testStyle.borderButtonColor}`)
// const buttonTextColorChat = computed(() => `${props.testStyle.buttonTextColor}`)


const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const doMessage = async (actionData) => {
  props.chatData.messageList.push(actionData)
  needScrollMessageList.value = true
  await sleep(750)
}

const doPopUp = async (actionData) => {
  popUpText.value = actionData.text
  popUpButtonText.value = actionData.buttonText
  showPopUp.value = true
}

const closePopup = () => {
  showPopUp.value = false
  doActions()
}

const doMoving = async (actionData) => {
  const nodeIndex = nodeDataList.value.findIndex(x => x.id === actionData.nodeId)
  if (nodeIndex===-1) {
    // Не найден узел с указанным id
    return false
  }  
  nodeNumber.value = nodeIndex
  await nodeStarting()
  return true
}

const endDialog = async () => {
  props.chatData.isEnd = true
}

const doActions = async () => {
  if (props.chatData.isEnd===true) {
    return
  }
  while (actionStack.value.length > 0) {    
    const currentAction = actionStack.value.pop()
    if (currentAction.actionType==="message") {
      await doMessage(currentAction.actionItemData)      
    }
    if (currentAction.actionType==="popUp") {
      doPopUp(currentAction.actionItemData)
      break
    }
    if (currentAction.actionType==="moveTo") {
      await doMoving(currentAction.actionItemData)
      break
    }
    if (currentAction.actionType==="endDialog") {
      await endDialog(currentAction.actionItemData)      
      if (currentAction.actionItemData.buttonNext?.useNewAction) {
        newDataButtonNext.value = currentAction.actionItemData.buttonNext
      }
      else {
        newDataButtonNext.value = ""
      }
      break
    }
  }
}

const nodeStarting = async () =>{
  if (nodeDataList.value.length === 0) {
    return
  }
  actionStack.value = nodeDataList.value[nodeNumber.value].startingActions.slice().reverse()
  doActions()
}

nodeStarting()

const clickSelect = async (selectData) => {
  actionStack.value = selectData.selectActions.slice().reverse()
  doActions()
}

const clickNext = () => {
  if (props.chatData.isEnd) {
    
    if (newDataButtonNext.value) {
      emit("action", newDataButtonNext.value.action)
    }
    else {
      emit("action", props.chatData.buttonNext.action)
    }

    // emit("action", {
    //   internalId: 0,
    //   checkQuestion: false,
    //   name: "next",
    //   closeSessionPick:false}
    // )


  }  
}
const clickPrevious = () => {
  emit("action", {
    internalId: 0,
    checkQuestion: false,
    name: "previous",
    closeSessionPick:false}
    )
}

const offNeedScroll = () => {
  needScrollMessageList.value = false
}


onMounted(() => {
    window.addEventListener('resize', () => {windowWidth.value = window.innerWidth} )
})
onUnmounted(() => {
    window.removeEventListener('resize', () => {windowWidth.value = window.innerWidth})
})

const toggleMobileChatSpace = () => {
  largeMobileChatSpace.value = !largeMobileChatSpace.value
}

const restartChat = () => {
  // messageList.value = []
  nodeNumber.value = 0
  props.chatData.messageList = []

  props.chatData.isEnd = false
  nodeStarting()
}

</script>

<style>

/* chat */
.chat-wrapper{
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  /* width: 100vw; */
  height: 100vh;
  /* min-height: 100vh; */
  max-height: 100vh;
  overflow-y: auto;
}

.chat-container{
  width: 100%;
  height: 100%;
   border: 1px solid black;
  display: flex;
  flex-direction: column;
  
  background-image: v-bind("urlBackgroundChatImage");
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center center;
  /* background-image: url("@/assets/images/chatBackground.jpg"); */
  /* padding-top: 60px; */
  padding-top: 6vh;
  padding-left: 3%;
  padding-right: 3%;
  box-sizing: border-box;
}
.chat-main{
  width: 100%;
  /* height: 100%; */
  height: calc(100% - 90px);
  display: flex;
}
.chat-message-window{
  width: 68%;
  height: 100%;
  display: flex;  
  padding-right: 4%;
  box-sizing: border-box;  
}
.chat-question-window{  
  width: 32%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chat-footer{
  width: 100%;
  height: 90px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.chat-button{
  width: 300px;
  height: 50px;
  /* background: #00C0E7; */
  font-family: Montserrat;
  font-size: 20px;
  font-weight: 400;
  line-height: 24px;
  letter-spacing: 0em;
  text-align: center;
  /* color: white; */
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  
  border: 1px solid;
  background: v-bind("buttonColorChat");
  border-color: v-bind("borderButtonColorChat");
  color: v-bind("buttonTextColorChat");
}
.chat-button-ozon{
  width: 300px;
  height: 50px;
  font-family: Montserrat;
  font-size: 20px;
  font-weight: 400;
  line-height: 24px;
  letter-spacing: 0em;
  text-align: center;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  
  border: 1px solid;
  background: #00ADD9;
  color: white;
  border-radius: 30px;
}

@media (min-width: 480px) {
  .chat-button-ozon:hover{
    background: #00aed998;  
  }
}

.chat-button-left{
  margin-right: 40px;
}
.disable-button{
  background-color: #D9D9D9;
  border-color: #D9D9D9;
  color: #B2B2B2;
  cursor: auto;
}

@media screen and (max-height: 720px) {
  .chat-container {
    padding-top: 5px;
  }  
}

@media screen and (max-width: 768px){  

  .chat-wrapper{
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100vw;
    height: 100%;
  }
  .chat-container{
    width: 100%;
    height: 100%;
    border: 1px solid black;
    display: flex;
    flex-direction: column;

    padding-top: 0;
    padding-left: 0;
    padding-right: 0;
    box-sizing: border-box;
  }

  .chat-main{
    flex-direction: column;
    height: calc(100% - 90px);
    flex-grow: 1;
  }
  .chat-message-window{
    min-height: 200px;
    width: 100%;
    height: 100%;
    display: flex;  
    padding-right: 0;
    box-sizing: border-box;
  }

  .chat-question-window{
    width: 100%;
    height: auto;
    display: flex;
    flex-direction: column;
  }
  .chat-question-window-hide{
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

}

@media screen and (max-width: 480px){



}

</style>