<template>
  <div class="content-title">
    <span v-html="props.componentData.title"></span>
    <img v-if="titleIconUrl" :src="titleIconUrl" class="content-title-icon" alt="">
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps(['componentData', 'testStyle'])

const titleIconUrl = computed(() => {
  const raw = props.componentData?.titleIcon?.imageURL
  if (typeof raw !== 'string') return ''
  return raw.trim()
})
</script>

<style>
.content-title{
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;

  font-family: Montserrat;
  font-size: 32px;
  font-weight: 700;
  line-height: 39px;
  letter-spacing: 0em;
  text-align: center;
  overflow: visible;
  /* margin-top: 15px; */
  margin-top: 5vh;
  margin-bottom: 15px;
  flex: 0 0 auto;
  
  /* color: v-bind("testStyle.titleColor"); */
}

.content-title span{
  display: block;
}

.content-title-icon{
  width: 34px;
  height: 34px;
  object-fit: contain;
  flex: 0 0 auto;
}

@media screen and (max-width: 1300px){
  .content-title{
    font-size: 24px;
    line-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
  }
  .content-title-icon{
    width: 28px;
    height: 28px;
  }
}

@media screen and (max-width: 480px){
  .content-title{
    font-size: 24px;
    line-height: 30px;
    margin-top: 8px;
    margin-bottom: 8px;
    height: auto;
    max-height: none;
    max-width: 90vw;
  }
  .content-title-icon{
    width: 24px;
    height: 24px;
  }
}

</style>
