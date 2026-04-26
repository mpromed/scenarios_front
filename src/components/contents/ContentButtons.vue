<template>
  <div class="content-buttons">
    <div
      v-for="(button, index) in props.componentData.buttonsList"
      :key="index"
      @click="buttonClick(button.action)"
      class="content-buttons-item"
    >
      {{ button.buttonName }}
  </div>
  </div>
</template>

<script setup>
import { defineEmits } from 'vue'

const props = defineProps(['componentData', 'testStyle'])
const emit = defineEmits(['action'])

const buttonClick = (action) => {
  if (action?.name) {
    emit('action', action)
    return
  }
  // Fallback for legacy JSON: if internalId provided without action.name.
  if (action && action.internalId !== undefined && action.internalId !== null) {
    emit('action', {
      ...action,
      name: 'moveToStep'
    })
  }
}
</script>

<style>
.content-buttons{
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  
  column-gap: 20px;
  flex-grow: 1;
  padding: 60px;
  padding-top: 20px;
  padding-bottom: 20px;
  box-sizing: border-box;
}
.content-buttons-item{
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
  /* background: v-bind("testStyle.buttonColor");
  border-color: v-bind("testStyle.borderButtonColor");
  color: v-bind("testStyle.buttonTextColor"); */
  background: #00ADD9;
  color: white;
  border-radius: 30px;
}
@media (min-width: 480px) {
  .content-buttons-item:hover{
    background: #00aed998;
    /* background: v-bind("testStyle.buttonColorHover");
    border-color: v-bind("testStyle.borderButtonColorHover");
    color: v-bind("testStyle.buttonTextColorHover"); */
  }
}

@media screen and (max-width: 480px){
  .content-buttons{
    padding: 10px;
    height: auto;
    flex-grow: 0;
    align-items: stretch;
    max-height: none;
  }
  .content-buttons-item{
    width: 100%;
  }
}
</style>
