<template>
  <teleport v-if="props.componentData.isTeleportButton && globalStore.isCheckboxLoaded" to="#check">
    <div class="content-buttons">
      <div v-for="(button, index) in props.componentData.buttonsList" :key="index" @click="buttonClick(button.action)"
        class="content-buttons-item">
        {{ button.buttonName }}
      </div>
    </div>
  </teleport>
  <div v-else class="content-buttons">
    <div v-for="(button, index) in props.componentData.buttonsList" :key="index" @click="buttonClick(button.action)"
      class="content-buttons-item">
      {{ button.buttonName }}
    </div>
  </div>
</template>

<script setup>
import { defineEmits } from 'vue'
import { useGlobalStore } from '@/stores/globalStore'

const globalStore = useGlobalStore()

const props = defineProps(['componentData', 'testStyle'])
const emit = defineEmits(['action'])

const buttonClick = (action) => {
  emit('action', action)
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
  padding-bottom: 0;
  box-sizing: border-box;
}
.content-buttons-item{
  width: 218px;
  height: 66px;
  /* background: #00C0E7; */
  font-family: Comfortaa;
  font-weight: 500;
  font-style: Medium;
  font-size: 24px;
  line-height: 150%;
  letter-spacing: -1.1%;
  text-align: center;
  /* color: white; */
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  
  /* border: 1px solid; */

  /* background: v-bind("testStyle.buttonColor");
  border-color: v-bind("testStyle.borderButtonColor");
  color: v-bind("testStyle.buttonTextColor"); */
  background: #004A94;
  color: white;
  border-radius: 100px;
}
@media (min-width: 480px) {
  /* .content-buttons-item:hover{
    background: #00aed998; */

    /* background: v-bind("testStyle.buttonColorHover");
    border-color: v-bind("testStyle.borderButtonColorHover");
    color: v-bind("testStyle.buttonTextColorHover"); */
  /* } */
}

@media screen and (max-width: 480px){
  .content-buttons{
    padding: 10px;
    height: 100%;
    flex-grow: 1;
    align-items: end;
    max-height: 100px;
  }
  .content-buttons-item{
    width: 100%;
  }
}
</style>
