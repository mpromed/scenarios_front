<template>
  <div class="content-image-wrapper">
    <div class="content-image">
      <div v-for="imageData in componentData.imagesList" class="content-image-item">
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
import { ref, watch} from 'vue'
import ModalImage from '@/components/contents/ModalImage.vue'
import { useScroll  } from '@vueuse/core'

const el = ref(HTMLElement | null)
const { x, y, isScrolling, arrivedState, directions } = useScroll(el)

const imagesWidthPercent = ref()
const imageItemWidthPercent = ref()
const imagesWidthPercentSmall = ref()
const imageItemWidthPercentSmall = ref()
const imagesWidthPercentMobile = ref()

const showModalImage = ref(false)
const ckickedImageURL = ref('')

const props = defineProps(['componentData'])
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
const disableScroll = () => {

  
};

const openModalImage = (image) => {
  ckickedImageURL.value = image
  showModalImage.value = true
  window.addEventListener('touchmove', disableScroll);
  window.addEventListener('touchmove', () => {
        console.log('Scrolling...', arrivedState)
      })
}

const closeModalImage = () => {
  showModalImage.value = false
  window.removeEventListener('touchmove', disableScroll);
}

</script>

<style>
* {
 outline: solid 1px red;
}
.content-image-wrapper{
  display: flex;
  justify-content: center;
  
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
