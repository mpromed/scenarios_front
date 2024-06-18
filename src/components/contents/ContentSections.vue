<template>
  <div class="content-sections">
    <!-- <div class="section-buttons"> -->
      <div v-for="section,index in props.componentData.sectionsList" class="section-button" :class="{'section-button-complete': section.isComplete && props.componentData.markCompletedSections !== false}" @click="buttonClick(section.action, index)">
        <div class="section-image-container">
          <img :src="checkMark" alt="section" class="check-mark" v-if="section.isComplete && props.componentData.markCompletedSections !== false">
          <img :src="section.image.imageURL" alt="section" class="section-button-image">
        </div>
        <div class="section-text-container">
          {{ section.buttonName }}
        </div>
        
        
      </div>
    <!-- </div> -->
  </div>
</template>

<script setup>
  import { defineEmits } from 'vue'
  import checkMark from '@/assets/images/check-green.svg'
  const props = defineProps(['componentData'])
  const emit = defineEmits(['action'])

  //Для локальной загрузки картинки
  // const getImage = (sectionImage) => {
  //   // return new URL(`/src/assets/images/${sectionImage}`, import.meta.url).href
  //   return new URL(`${sectionImage}`, import.meta.url).href     
  // }

  const buttonClick = (action, index) => {
    props.componentData.sectionsList[index].isComplete = true
    emit('action', action)
  }
</script>

<style>
.content-sections{
  display: flex;
  align-items: center;
  justify-content: center;
  column-gap: 40px;
  width: 100%;
  padding: 60px;
  box-sizing: border-box;
}
/* .section-buttons{
  display: flex;
  margin-bottom: 30px;
} */
.section-button{
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 260px;
  height: 260px;
  cursor: pointer;
  background: #F4F5F7;
}
.section-button-complete{
  background: #E0FFd2;
}
.section-button-image{
  max-width: 100%;
  max-height: 100%;
}
.check-mark{
  position: absolute;
  /* margin-right: -150px;
  margin-top: -130px; */
  top: 10px;
  right: 10px;
  max-height: 7vw;
  max-width: 7vw;
}
.section-image-container{
  height: 70%;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  padding: 20px;
}
.section-text-container{
  height: 30%;

  font-family: Montserrat;
  font-size: 20px;
  font-weight: 600;
  line-height: 24px;
  letter-spacing: 0em;
  text-align: center;
  color: #4D4D4D;
}

@media screen and (max-width: 480px){
  .content-sections{
    display: grid;
    grid-template-columns: 50% 50%;
    align-items: center;
    justify-content: center;
    column-gap: 20px;
    row-gap: 20px;
    width: 100%;
    padding: 10px;
    box-sizing: border-box;
  }
  /* .section-button{
    width: 50%;
  } */
  .section-text-container{
    font-size: 16px;
    word-wrap: break-word;
  }
}
</style>
