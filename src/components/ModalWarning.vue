<template>
  <div class="modal-warning-wrapper">
    <div class="modal-warning">

      <div class="warning-left">
        <img :src="image.imageURL" alt="">
      </div>
      <div class="warning-right">
        <div v-html="props.text" class="warning-text"></div>
      </div>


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

// const props = defineProps({
//   text: {
//     type: String,
//     default: ''
//   },
//   color: {
//     type: String,
//     default: ''
//   },
//   image: {
//     type: String,
//     default: 'correct.svg'
//   },
//   buttons: {
//     type: []
//   }
// })

const props = defineProps(['text', 'color', 'image', 'buttons'])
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
  /* flex-direction: column; */
  /* justify-content: center; */
  /* align-items: center; */
  width: 658px;
  height: 328px;

  /* min-width: 400px;
  max-width: 600px;
  min-height: 200px;
  max-height: 300px; */
  padding: 20px;
  overflow-y: auto;

  /* background-color: #FFFFFF; */
  background-color: v-bind('color');
  border-radius: 20px;

}

.warning-left{
  width: 50%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.warning-right {
  width: 50%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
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
  font-family: Comfortaa;
  font-weight: 500;
  font-size: 32px;
  line-height: 150%;
  letter-spacing: -0.01em;
  text-align: center;
  color: #000;
}
</style>
