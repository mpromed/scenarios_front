<template>
  <div v-html="props.componentData.text" class="content-text"
                                        :class="{'question-count': props.componentData.text.includes('Вопрос')}"></div>
</template>

<script setup>
const props = defineProps(['componentData', 'testStyle'])
</script>

<style>
.content-text{
  font-family: Montserrat;
  font-size: 18px;
  font-weight: 400;
  line-height: 22px;
  letter-spacing: 0em;
  text-align: left;

  padding-top: 5px;
  padding-bottom: 5px;
  width: 100%;
  /* max-width: 68vw; */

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