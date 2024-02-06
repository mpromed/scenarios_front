<template>
  <div class="modal-image-wrapper" 
    @click="clickModal()"
  >
    <div class="modal-image-container">
      <img :src="imageURL" class="modal-image">
    </div>
  </div>
</template>

<script setup>
  const props = defineProps(['imageURL'])
  const emits = defineEmits(['closeModal'])

  const clickModal = () => {
    emits('closeModal',  true)    
  }

</script>

<style>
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

  @media screen and (max-width: 480px){
    .modal-image-wrapper {
      /* width: auto; */
      /* min-width: 100vw; */
      overflow-x: auto;
    }
    .modal-image-container {
      max-width: none;
      width: auto;
      /* height: 95%; */
      /* overflow-x: auto; */
    }
    .modal-image {
      max-width: none;
      width: auto;
    }
    
  }
</style>