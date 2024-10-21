<template>
<div class="chat-container">
  <div class="chat-main">
    <div class="chat-message-window"
      
    >
      <chatMessages
        v-if="messageList.length > 0"
        :messageList = "messageList"        
        >
      </chatMessages>
        
    </div>
    <div class="chat-question-window">
        <chatSelections
          v-if="nodeDataList.length>0"
          :selectionQuestion = nodeDataList[nodeNumber].selectionQuestion
          :selectionList = "nodeDataList[nodeNumber].selectionList"
          :chatStyles = "chatData.chatStyles"
          @clickSelect = clickSelect($event)
        >
        </chatSelections>
    </div>
  </div>

  <div class="chat-footer">
    <button class="chat-button chat-button-left">Назад</button>
    <button class="chat-button"
      :class="[{'disable-button': !props.chatData.isEnd}]"
      @click="clickNext"
    >Далее</button>
  </div>
</div>

<chatActionPopUp
  v-if="showPopUp"
  :popUpText = "popUpText"
  @closePopup = closePopup()
/>

</template>


<script setup>
import { ref} from 'vue'
import chatSelections from '@/components/chat/chatSelections.vue'
import chatMessages from '@/components/chat/chatMessages.vue'
import chatActionPopUp from '@/components/chat/chatActionPopUp.vue'

const props = defineProps(["chatData"])
const emit = defineEmits(["action"])
console.log(1111111);
console.log(props.chatData);
const nodeDataList = ref(props.chatData.nodeDataList)

const firstOpening = true
const showPopUp = ref(false)
const popUpText = ref("")
const nodeNumber = ref(0)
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
const messageList = ref([])

const actionStack = ref([])

const doMessage = async (actionData) => {
  messageList.value.push(actionData)
}

const doPopUp = async (actionData) => {
  popUpText.value = actionData.text
  showPopUp.value = true
}

const closePopup = () => {
  showPopUp.value = false
  doActions()
}

const doMoving = async (actionData) => {
  const nodeIndex = nodeDataList.value.findIndex(x => x.id === actionData.nodeId)
  if (nodeIndex===-1) {
    console.log("Не найден узел с указанным id")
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
    emit("action", {
      internalId: 0,
      checkQuestion: false,
      name: "next",
      closeSessionPick:false}
    )
  }  
}

</script>

<style>

/* chat */
.chat-wrapper{
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
}

.chat-container{
  width: 100%;
  height: 100%;
  border: 1px solid black;
  display: flex;
  flex-direction: column;
  background-image: url("@/assets/images/chatBackground.jpg");
  padding-top: 60px;
  padding-left: 60px;
  padding-right: 60px;
  box-sizing: border-box;
}
.chat-main{
  width: 100%;
  height: 100%;
  display: flex;
}
.chat-message-window{
  width: 1230px;
  height: 100%;
  display: flex;  
  padding-right: 80px;
  box-sizing: border-box;
}
.chat-question-window{
  width: 560px;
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
  width: 260px;
  height: 50px;
  background-color: #00395E;
  color: #FFFFFF;
  border-radius: 8px;

  font-family: Inter;
  font-size: 24px;
  font-weight: 400;
  line-height: 29.05px;
  text-align: center;
  cursor: pointer;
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
</style>