<template>
  <div class="modal-image-wrapper" 
    @click="clickModal()"
  >
    <div class="modal-image-container">
      <img :src="imageURL" class="modal-image">
      <el-button type="info" class="close-btn" :icon="Close" circle />
          

    </div>
  </div>
</template>

<script setup>
import { Close } from '@element-plus/icons-vue'
  const props = defineProps(['imageURL'])
  const emits = defineEmits(['closeModal'])

  const clickModal = () => {
    emits('closeModal',  true)    
  }

</script>

<style>
/* * {
 outline: solid 1px red;
} */
  .modal-image-wrapper {
    position: fixed;
    left: 0;
    top: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0,0,0,.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2;
  }
  .modal-image-container {
    width: 95%;
    height: 95%;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .modal-image {
    /* max-width: 100%;
    max-height: 100%; */
    max-width: 100%;
    height: 100%;
    border: solid black 1px;
    box-sizing: border-box;
    -moz-box-sizing: border-box;
    -webkit-box-sizing: border-box;
  }
  .close-btn{
    margin-top: 10px;
    margin-left: -45px;
    align-self: start;
    /* z-index: 2; */
    /* width: 20px;
    height: 20px; */
  }

  @media screen and (max-width: 480px){
    .modal-image-wrapper {
      position: absolute;
      width: auto;
      overflow-y: hidden;
    }
    .modal-image-container {
      max-width: none;
    }
    .modal-image {
      max-width: none;
    }
    img{
      display: block;
      margin: 0;
    }
  }
</style>