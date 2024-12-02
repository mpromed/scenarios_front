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
  width: 500px;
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
</style>