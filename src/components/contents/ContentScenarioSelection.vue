<template>
  <div v-if="componentData.selectionList" class="scenario-selection-list-wrapper">
    <div v-for="selection, index in componentData.selectionList" :key="index" class="scenario-selection-list">
      <div class="scenario-selection-item">
        <div class="scenario-selection-image-wrapper">
            <img :src="selection.image.imageURL" alt="">
            
        </div>
        <div class="scenario-selection-text-wrapper">
          <div v-html="selection.text" class="scenario-selection-text-wrapper"></div>
        </div>
        <div class="scenario-selection-button-wrapper">
          <div @click="openScenario(selection.action)"  class="scenario-selection-button">
            Начать
          </div>
        </div>        
      </div>
    </div>    
  </div>
</template>

<script setup>
const props = defineProps(['componentData'])
const emit = defineEmits(['action'])

const openScenario = (action) => {
  emit('action', action)
}

</script>

<style>
.scenario-selection-list-wrapper{
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  column-gap: 40px;
  margin-top: 40px;
}
.scenario-selection-list{
  display: flex;
  justify-content: center;  
  /* width: 100%; */
}
.scenario-selection-item{
  display: flex;
  flex-direction: column;
  width: 350px;
  height: 600px;
  border-radius: 20px;  
  padding: 30px;
  box-sizing: border-box;
  background: #FFFFFF;
}

.scenario-selection-image-wrapper{
  display: flex;
  justify-content: center;
  width: 100%;
  margin-bottom: 17px;
}
.scenario-selection-text-wrapper{
  display: flex;
  justify-content: center;
  width: 100%;
  font-family: Inter;
  font-weight: 400;
  font-style: Regular;
  font-size: 16px;
  line-height: 100%;
  letter-spacing: 0%;
  color: #000000;
}
.scenario-selection-text{
  /* display: flex;
  justify-content: center;
  width: 100%; */
}

.scenario-selection-button-wrapper{
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: end;
  flex-grow: 1;
}

.scenario-selection-button{
  display: flex;
  justify-content: center;
  align-items: center;
  width: 210px;
  height: 60px;
  border-radius: 100px;
  background: #274470;
  font-family: Inter;
  font-weight: 400;
  font-style: Regular;
  font-size: 24px;
  line-height: 100%;
  letter-spacing: 0%;
  text-align: center;
  color: #FFFFFF;
  cursor: pointer;
}

</style>
