<template>
  <div class="chat-selection-button"
  >
    {{ selectionItem.selectionName }}
    

  </div>

</template>


<script setup>

const props = defineProps(["selectionItem", "chatStyles"])
// const emit = defineEmits(["actionClick"])

const rightPanelAnswerRadiusPx = `${props.chatStyles.rightPanelAnswerRadius}px`

</script>


<style>
.chat-selection-button{
  width: 100%;
  margin-bottom: 16px;
  /* background-color: #DDDDDD; */
  background-color: v-bind("chatStyles.rightPanelAnswerBackgroundColor");
  padding: 20px;
  /* border-radius: 8px; */
  border-radius: v-bind("rightPanelAnswerRadiusPx");
  box-sizing: border-box;
  cursor: pointer;

  font-family: Inter;
  font-size: 16px;
  font-weight: 400;
  line-height: 19.36px;
  text-align: left;
}

@media screen and (max-height: 720px) {
  .chat-selection-button{
    padding-top: 10px;
    padding-bottom: 10px;
  }
}

@media screen and (max-width: 768px){
  .chat-selection-button{
    width: 100%;
  }
}

@media screen and (max-width: 480px){
  .chat-selection-button{
    min-height: 36px;
    margin-bottom: 10px;
    padding-left: 10px;
    padding-right: 10px;
    padding-top: 6px;
    padding-bottom: 6px;

    font-size: 12px;
    line-height: 14px;
  }
}

</style>