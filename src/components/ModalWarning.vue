<template>
  <div class="modal-warning-wrapper">
    <div class="modal-warning">
      <!-- <div class="modal-warning-image-container">
        <img :src="getImage()" alt="warning image" />
      </div>       -->
      <div v-html="props.text" class="warning-text"></div>

      <!-- <div class="modal-warning-buttons">
        <button
          v-for="(button, index) in props.buttons"
          :key="index"
          @click="buttonClick(button.action)"
        >
          {{ button.buttonName }}
        </button>
      </div> -->
    </div>
  </div>
</template>

<script setup>
import { defineEmits } from 'vue'

const props = defineProps({
  text: {
    type: String,
    default: ''
  },
  color: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: 'correct.svg'
  },
  buttons: {
    type: []
  }
})
const emit = defineEmits(['action'])

const getImage = () => {
  return new URL(`/src/assets/images/warningImages/${props.image}`, import.meta.url).href
}

const buttonClick = (action) => {
  emit('action', action)
}
</script>

<style>
.modal-warning-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  position: fixed;
  width: 100%;
  height: 100vh;
  z-index: 10;
}
.modal-warning {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-width: 400px;
  max-width: 600px;
  min-height: 200px;
  max-height: 300px;
  padding: 20px;
  overflow-y: auto;
  background-color: v-bind('color');
}
.modal-warning-buttons {
  display: flex;
  justify-content: center;
}
.modal-warning-image-container{
  display: flex;
  justify-content: center;
  align-items: center;
  width: 120px;
  height: 120px;
}
.warning image{
  max-width: 100%;
  max-height: 100%;
}
.warning-text{
    font-family: 'Montserrat';
    font-style: normal;
    font-weight: 400;
    font-size: 20px;
    line-height: 24px;
    text-align: center;
    color: #FFFFFF;
}
</style>
