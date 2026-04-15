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

/* Emphasize "ВЕРНО/НЕВЕРНО" explanation rows in rationale screens. */
.content-text :deep(span[style*="#028800"]),
.content-text :deep(span[style*="#008800"]),
.content-text :deep(span[style*="rgb(2, 136, 0)"]) {
  display: inline-block;
  width: 100%;
  box-sizing: border-box;
  background: #e9f8e9;
  border-radius: 8px;
  padding: 8px 10px;
}

.content-text :deep(span[style*="#880000"]),
.content-text :deep(span[style*="rgb(136, 0, 0)"]) {
  display: inline-block;
  width: 100%;
  box-sizing: border-box;
  background: #fdecec;
  border-radius: 8px;
  padding: 8px 10px;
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