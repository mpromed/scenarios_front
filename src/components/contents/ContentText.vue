<template>
  <div
    v-html="displayHtml"
    class="content-text"
    :class="{ 'question-count': (props.componentData.text || '').includes('Вопрос') }"
  ></div>
</template>

<script setup>
import { computed } from 'vue'
import { renderReviewSources } from '@/Services/reviewSources.js'
import { formatRationaleHtml } from '@/utils/formatRationaleHtml.js'

const props = defineProps(['componentData', 'testStyle', 'sourceReviewEnabled', 'sourceReviewVisible'])

const displayHtml = computed(() => renderReviewSources(formatRationaleHtml(props.componentData?.text || ''), props.componentData?.reviewSources, props.sourceReviewEnabled, props.sourceReviewVisible))
</script>

<style>
.content-text .review-source{border-left:3px solid #164c72;padding-left:10px;overflow-wrap:anywhere}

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

/* Обоснование ВЕРНО/НЕВЕРНО: подложка (без :deep — стиль не scoped, иначе селектор невалиден в браузере) */
.content-text .rationale-block {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border-radius: 8px;
  margin: 0.35em 0;
}

.content-text .rationale-block--correct {
  background: #e9f8e9;
}

.content-text .rationale-block--incorrect {
  background: #fdecec;
}

.content-text .rationale-block strong {
  font-weight: 700;
  letter-spacing: 0.02em;
}

/* Старые варианты с цветом текста в inline style */
.content-text span[style*="#028800"],
.content-text span[style*="#008800"],
.content-text span[style*="rgb(2, 136, 0)"] {
  display: inline-block;
  width: 100%;
  box-sizing: border-box;
  background: #e9f8e9;
  border-radius: 8px;
  padding: 8px 10px;
}

.content-text span[style*="#880000"],
.content-text span[style*="rgb(136, 0, 0)"] {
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