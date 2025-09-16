<template>
  <div v-if="props.componentData.textType ==='1'" v-html="props.componentData.text" class="content-text-absolute-type1">
  </div>
  <div v-if="props.componentData.textType === '2'" class="content-text-absolute-type2">
    <div class="image-final-wrapper">
      <img src="@/assets/images/final.svg" alt="">
    </div>
    <div v-html="props.componentData.text">

    </div>
    <div class="image-final-wrapper">
      <img src="@/assets/images/finalEnd.svg" alt="">
    </div>

    <div class="final-button-wrapper">
      <div class="final-button">Начать сначала</div>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps(['componentData', 'testStyle'])

const absoluteTop = computed(() => props.componentData.absolutePositionTop + 'px')
const absoluteLeft = computed(() => props.componentData.absolutePositionLeft + 'px')

</script>

<style>
.content-text-absolute-type1{
  position: absolute;
  /* top: v-bind('absoluteTop');
  left: v-bind('absoluteLeft'); */

  top: 33px;
  left: 160px;

  border-radius: 20px;
  width: 1600px;
  min-height: 187px;
  background: rgba(255, 255, 255, 0.66);

  padding-top: 30px;
  padding-left: 58px;
  padding-right: 30px;
  padding-bottom: 10px;
  box-sizing: border-box;

  font-family: 'Comfortaa';
  font-weight: 500;
  font-size: 24px;
  line-height: 150%;
  letter-spacing: -0.01em;
  color: rgba(0, 0, 0, 0.8);
}
.content-text-absolute-type2{
position: absolute;
  /* top: v-bind('absoluteTop');
  left: v-bind('absoluteLeft'); */

  top: 160px;
  left: 846px;

  border-radius: 20px;
  width: 980px;
  min-height: 187px;
  background: rgba(255, 255, 255, 0.66);

  padding-top: 30px;
  padding-left: 58px;
  padding-right: 30px;
  padding-bottom: 10px;
  box-sizing: border-box;

  font-family: 'Comfortaa';
  font-weight: 500;
  font-size: 24px;
  line-height: 150%;
  letter-spacing: -0.01em;
  color: rgba(0, 0, 0, 0.8);
}

.image-final-wrapper{
  display: flex;
  justify-content: center;
  width: 100%;
  margin-bottom: 30px;
}

.final-button-wrapper{
  display: flex;
  justify-content: center;
  width: 100%;
  margin-bottom: 50px;
}

.final-button {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 100px;
  width: 336px;
  height: 66px;
  background: #004a94;

  font-family: Comfortaa;
  font-weight: 500;
  font-size: 24px;
  line-height: 150%;
  letter-spacing: -0.01em;
  color: #fff;
}

.content-text{
  /* position: absolute;
  top: v-bind('absoluteTop');
  left: v-bind('absoluteLeft');

  border-radius: 20px;
  width: 1600px;
  min-height: 187px;
  background: rgba(255, 255, 255, 0.66); */


  font-family: Montserrat;
  font-size: 18px;
  font-weight: 400;
  line-height: 22px;
  letter-spacing: 0em;
  text-align: left;

  padding-top: 5px;
  padding-bottom: 5px;
  width: 100%;
  word-wrap: break-word;

  color: v-bind("testStyle.textColor");
}
.question-count{
  padding-top: 2vh;
}

.content-text p{
  margin-top: 0.5em;
  margin-bottom: 0.5em;  
}

@media screen and (max-width: 480px){
  .content-text{
    font-size: 14px;
    max-width: 90vw;
    padding-top: 0;
    padding-bottom: 0;
  }
  .question-count{
    padding-top: 0;
  }
}
</style>