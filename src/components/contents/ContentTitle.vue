<template>
  <div v-html="props.componentData.title" class="content-title"></div>
</template>

<script setup>
const props = defineProps(['componentData', 'testStyle'])
</script>

<style>
.content-title{
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;

  font-family: Montserrat;
  font-size: 32px;
  font-weight: 700;
  line-height: 39px;
  letter-spacing: 0em;
  text-align: center;
  /* margin-top: 15px; */
  margin-top: 5vh;
  margin-bottom: 15px;
  flex-grow: 1;
  
  /* color: v-bind("testStyle.titleColor"); */
}

@media screen and (max-width: 1300px){
  .content-title{
    font-size: 24px;
    line-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
  }
}

@media screen and (max-width: 480px){
  .content-title{
    font-size: 24px;
    line-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    max-height: 100px;
    max-width: 90vw;
  }
}

</style>
