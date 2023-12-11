<template>
  <div class="content-image-wrapper">
    <div class="content-image">
      <div v-for="imageData in componentData.imagesList" class="content-image-item">
        <div>
          <!-- <img :src="getImage(imageData.imageURL)" alt="image" class="content-image-image"> -->
          <img :src="imageData.imageURL" class="content-image-image">
        </div>
        <div class="content-image-label">
          {{ imageData.label }}
        </div>
      </div>
    </div>
  </div>  

</template>

<script setup>
import { ref } from 'vue'
const imagesWidthPercent = ref()
const imageItemWidthPercent = ref()

const props = defineProps(['componentData'])
imagesWidthPercent.value = props.componentData.imagesWidthPercent + "%"
imageItemWidthPercent.value = 100/props.componentData.imagesList.length + "%"

const getImage = (imageURL) => {
  // return new URL(`/src/assets/images/${imageURL}`, import.meta.url).href
  
  // return new URL(`${imageURL}`, import.meta.url).href 

  return new URL(`/src/assets/images/${imageURL}`, import.meta.url).href
}

</script>

<style>
.content-image-wrapper{
  display: flex;
  justify-content: center;
  
  /* border: 1px dotted grey */
}
.content-image{
  display: flex;
  justify-content: space-around;
  width: v-bind('imagesWidthPercent');
  /* width: 100%; */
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
</style>
