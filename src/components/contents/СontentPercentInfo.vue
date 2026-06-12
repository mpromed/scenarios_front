<template>
<div class="content-percent">
  <div class="percent-image-container">
    <!-- <img :src="getImage(componentData.image.imageURL)" class="percent-image"> -->
    <img :src="componentData.image.imageURL" class="percent-image">
  </div>
  <!-- <div v-html="componentData.text"> -->
  <div class="percent-text">
    Только {{ randomPercent(componentData.firstPercent, componentData.secondPercent) }}% пользователей сумели пройти этот сценарий с первого раза!
  </div>
</div>
</template>

<script setup>
  
  const props = defineProps(['componentData'])
  const getImage = (imageURL) => {
  // return new URL(`/src/assets/images/${imageURL}`, import.meta.url).href
  // return new URL(`${imageURL}`, import.meta.url).href
  return new URL(`/src/assets/images/${imageURL}`, import.meta.url).href
  }

  const randomPercent = (firstPercent, secondPercent) => {
    return (Math.random() * (secondPercent - firstPercent) + firstPercent).toFixed(0) 
  }
</script>

<style scoped>
.content-percent{
  display: flex;

}
.percent-image-container{
  display: flex;
}
.percent-image{
  width: 100%;
  height: 100%;
}
.percent-text{
    font-family: 'Montserrat';
    font-style: normal;
    font-weight: 400;
    font-size: 20px;
    line-height: 24px;    
    color: #D16BBE;
    padding-left: 50px;
    box-sizing: border-box;
}
</style>