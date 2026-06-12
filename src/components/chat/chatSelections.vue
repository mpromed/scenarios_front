
<template>
  <div class="chat-selections">
    <div class="selection-header-wrapper"> 
      <div class="selection-header-image-container">
        <!-- <img src="@/assets/images/chatDoctor.svg" alt="" class="selection-header-image"> -->
        <img :src="chatStyles.chatFirstPersonImage" alt="" class="selection-header-image">
      </div>
      <div class="selection-header-text">
        {{ selectionQuestion }}
      </div>
      <div
        v-if="windowWidth <= 768"
      >
        <div v-if="largeMobileChatSpace" @click="toggleMobileChatSpace">
          <img src="@/assets/images/chatButtonUp.svg" alt="" class="">
        </div>
        <div v-else @click="toggleMobileChatSpace">
          <img src="@/assets/images/chatButtonDown.svg" alt="" class="">
        </div>
      </div>
    </div>
    
    <div v-if="!largeMobileChatSpace" class="chat-selection-buttons-wrapper">
      <chatSelectionItem
        v-for="selectionItem in selectionList"
        :selectionItem = "selectionItem"
        :chatStyles = "chatStyles"
        @click = "clickSelectionItem(selectionItem)"
      >
      </chatSelectionItem>
      <div v-if="showButtonRestartChat && isEnd" @click="restartChat" class="chat-restart-button">
        <img src="@/assets/images/chatRestart.svg" alt="" class="">
      </div>
    </div>

  </div>

<!-- <chatActionPopUp
  v-if="showPopup"
  @closePopup = closePopup()
/> -->

</template>

<script setup>
import { ref} from 'vue'
import chatSelectionItem from '@/components/chat/chatSelectionItem.vue'
import chatActionPopUp from '@/components/chat/chatActionPopUp.vue'

const props = defineProps(["selectionList", "selectionQuestion", "chatStyles", "windowWidth", "largeMobileChatSpace", "isEnd", "showButtonRestartChat"])
const emit = defineEmits(["clickSelect", "toggleMobileChatSpace", "restartChat"])
// const showPopup = ref(false)

const rightPanelBorderRadiusPx = `${props.chatStyles.rightPanelBorderRadius}px`

const clickSelectionItem = (selectionItem) => {

  emit("clickSelect", selectionItem)

  // for (let i = 0; i < selectionItem.selectActions.length; i++) {
  //   if (selectionItem.selectActions[i].actionType === "popUp") {
  //     showPopup.value = true
  //   }    
  // }    
}

const toggleMobileChatSpace = () => {
  emit("toggleMobileChatSpace")
}

const restartChat = () => {
  emit("restartChat")
}

// const closePopup = () => {
//   showPopup.value = false
// }


</script>

<style>
.chat-selections{
  /* width: 560px; */
  width: 100%;
  /* height: 770px; */
  height: 100%;
  /* max-height: calc(100% - 90px); */
  border: 1px solid #00395E;
  border-color: v-bind("chatStyles.rightPanelBorderColor");
  border-radius: v-bind("rightPanelBorderRadiusPx");
  /* background-color: #FFFFFF; */
  background-color: v-bind("chatStyles.rightPanelBackgroundColor");
  padding-left: 30px;
  padding-right: 30px;
  
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 50px;
  box-sizing: border-box;
}
.selection-header-wrapper{
  /* width: 500px; */
  width: 100%;
  display: flex;
  margin-bottom: 40px;  
}
.selection-header-image-container{
  width: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.selection-header-image{
  width: 100%;
}
.selection-header-text{
  display: flex;
  justify-content: start;
  align-items: center;
  padding-left: 28px;
  box-sizing: border-box;
  flex-grow: 1;

  font-family: Inter;
  font-size: 24px;
  font-weight: 400;
  line-height: 29.05px;
  text-align: center;
  /* color: #00395E; */
  color: v-bind("chatStyles.rightPanelTitleColor");
}

.chat-selection-buttons-wrapper{
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;  
  box-sizing: border-box;
  overflow-y: auto;
}

@media screen and (max-width: 1320px){
  .chat-selections{
    padding-left: 15px;
    padding-right: 15px;
  }
}

@media screen and (max-height: 720px) {
  .chat-selections{
    padding-top: 20px;
  }
  .selection-header-wrapper{
    margin-bottom: 10px;  
  }
}

@media screen and (max-width: 768px){
  .chat-selections{
    width: 100%;
    height: 100%;
    padding-left: 10px;
    padding-right: 10px;
    padding-top: 15px;
  }

  .selection-header-wrapper{
    width: 100%;
    display: flex;
    margin-bottom: 16px;
  }

  .selection-header-image-container{
    width: 40px;
  }
}

@media screen and (max-width: 480px){
  .selection-header-text{
    font-size: 16px;
    line-height: 19px;
  }

  .chat-restart-button {
    display: flex;
    justify-content: center;
    width: 100px;
    height: 100px;
    margin-bottom: 20px;
  }

  .chat-restart-button-image {
    width: 100%;
    height: 100%;
  }
  
}
</style>