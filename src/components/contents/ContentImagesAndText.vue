<template>
  <div class="content-image-and-text">
    <div class="content-image-wrapper">
      <div class="content-image">
        <div v-for="imageData, index in componentData.imagesList" class="content-image-item" :key="index">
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

    <div v-html="props.componentData.text" class="content-text"></div>
  </div>

  <ModalImage
    v-if="showModalImage"
    :imageURL="ckickedImageURL"
    @closeModal="closeModalImage"
  />

</template>

<script setup>
import { ref, watchEffect, computed} from 'vue'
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

const props = defineProps(['componentData', 'testStyle'])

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

<style scope>
.content-image-and-text{
  display: flex;
  width: 100%;
  border: 1px solid black;
  box-sizing: border-box;
}
.content-image-wrapper{
  display: flex;
  justify-content: center;
  width: 50%;
  height: auto;
  border-right: 1px solid black;
  box-sizing: border-box;
  /* border: 1px dotted grey */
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


.content-text{
  font-family: Montserrat;
  font-size: 18px;
  font-weight: 400;
  line-height: 22px;
  letter-spacing: 0em;
  text-align: left;

  padding-top: 5px;
  padding-bottom: 5px;
  width: 50%;

  word-wrap: break-word;

  color: v-bind("testStyle.textColor");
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

  .content-text{
    font-size: 14px;
  }
}
</style>
