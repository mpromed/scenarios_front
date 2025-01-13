<template>
  <div class="content-image-wrapper" :class="[{'content-image-wrapper-step-1': props.step===1}]">
    <div class="content-image">
      <div v-for="imageData in componentData.imagesList" class="content-image-item" >
        <div @click="openModalImage(imageData.imageURL)">
          <!-- <img :src="getImage(imageData.imageURL)" alt="image" class="content-image-image"> -->
          <img :src="imageData.imageURL" class="content-image-image">
        </div>
        <div class="content-image-label">
          {{ imageData.label }}
        </div>
      </div>
    </div>
  </div>

  <ModalImage
    v-if="showModalImage"
    :imageURL="ckickedImageURL"
    @closeModal="closeModalImage"
  />

</template>

<script setup>
import { ref, watch, computed} from 'vue'
import ModalImage from '@/components/contents/ModalImage.vue'
import {useGlobalStore} from '@/stores/globalStore.js'

const globalStore = useGlobalStore()
const imagesWidthPercent = ref()
const imageItemWidthPercent = ref()
const imagesWidthPercentSmall = ref()
const imageItemWidthPercentSmall = ref()
const imagesWidthPercentMobile = ref()

const showModalImage = ref(false)
const ckickedImageURL = ref('')

const props = defineProps(['componentData', 'step'])
imagesWidthPercent.value = props.componentData.imagesWidthPercent + "%"
imageItemWidthPercent.value = 100/props.componentData.imagesList.length + "%"

imagesWidthPercentSmall.value = props.componentData.imagesWidthPercentSmall + "%"
imageItemWidthPercentSmall.value = 100/props.componentData.imagesList.length + "%"

imagesWidthPercentMobile.value = props.componentData.imagesWidthPercentMobile + "%"


const getImage = (imageURL) => {
  // return new URL(`/src/assets/images/${imageURL}`, import.meta.url).href
  
  // return new URL(`${imageURL}`, import.meta.url).href 

  return new URL(`/src/assets/images/${imageURL}`, import.meta.url).href
}

const openModalImage = (image) => {
  if(document.documentElement.clientWidth >= 480 && props.componentData.clickEnlarge){
    ckickedImageURL.value = image
    showModalImage.value = true
    globalStore.scrollDisabled = true
  }
  // window.addEventListener('touchmove', globalStore.scrollToTop);
}

const closeModalImage = () => {
  showModalImage.value = false
  globalStore.scrollDisabled = false
  // window.removeEventListener('touchmove', globalStore.scrollToTop);
}

</script>

<style>
.content-image-wrapper{
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: auto;
  background-color: #00ADD9;
  height: 60vh;
  /* border: 1px dotted grey */
}

.content-image-wrapper-step-1{
  height: auto;
  background-color: transparent;  
}

.content-image{
  display: flex;
  justify-content: space-around;
  width: v-bind('imagesWidthPercent');
}
.content-image-item{  
  width: v-bind('imageItemWidthPercent');
  padding: 5px;
}
.content-image-image{
  width: 100%;  
}
.content-image-label{
  padding-top: 4px;
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 400;
  font-size: 18px;
  line-height: 22px;    
}

@media screen and (max-width: 1000px){
  .content-image{
    width: v-bind('imagesWidthPercentSmall');
  }
  .content-image-item{  
    width: v-bind('imageItemWidthPercentSmall');
    padding: 5px;
  }
}

@media screen and (max-width: 480px){
  .content-image{
    width: v-bind('imagesWidthPercentMobile');
    flex-wrap: wrap;
  }
  .content-image-item{  
    width: v-bind('imagesWidthPercentMobile');
  }
}
</style>
