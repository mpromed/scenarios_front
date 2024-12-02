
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
    </div>

    <chatSelectionItem
      v-for="selectionItem in selectionList"
      :selectionItem = "selectionItem"
      :chatStyles = "chatStyles"
      @click = "clickSelectionItem(selectionItem)" 
    >

    </chatSelectionItem>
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

const props = defineProps(["selectionList", "selectionQuestion", "chatStyles"])
const emit = defineEmits(["clickSelect"])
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

// const closePopup = () => {
//   showPopup.value = false
// }


</script>

<style>
.chat-selections{
  width: 560px;
  height: 770px;
  border: 1px solid #00395E;
  border-color: v-bind("chatStyles.rightPanelBorderColor");
  border-radius: v-bind("rightPanelBorderRadiusPx");
  /* background-color: #FFFFFF; */
  background-color: v-bind("chatStyles.rightPanelBackgroundColor");
  
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 50px;
  box-sizing: border-box;
}
.selection-header-wrapper{
  width: 500px;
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

  font-family: Inter;
  font-size: 24px;
  font-weight: 400;
  line-height: 29.05px;
  text-align: center;
  /* color: #00395E; */
  color: v-bind("chatStyles.rightPanelTitleColor");
}

</style>