<template>
  <div :class="{'multi-wrapper': componentData.isAnswersWithImage,
              'image-answers-wrapper': componentData.isAnswersOnImage}">

  <ContentAnswersOnImage :componentData=props.componentData @switchAnswer="switchAnswer" v-if="componentData.isAnswersOnImage"/>
  <!-- <div>{{componentData}}</div> -->
  <div class="left-side" v-if="componentData.isAnswersWithImage">
    <ContentImages
    :componentData=reactiveImagesData.imagesData
    v-if="props.componentData.answersButtonType === 'imageHoverButtons'"
    />
    <ContentImages
    v-else
    :componentData=componentData.imagesData
    :step="step"
    />
  </div>
  <div :class="{'right-side': componentData.isAnswersWithImage}" class="flex-justify-center">
    <ContentText v-if="componentData.isAnswersWithImage && componentData.textData != undefined"
      :componentData=componentData.textData
      :testStyle="props.testStyle"
    />
    <div class="content-answers">
      <div v-if="props.componentData.hints">
        <div v-html="props.componentData.hintText" class="answers-hint-text"></div>
      </div>

      <ul v-if="props.componentData.answersButtonType === 'checkboxes'" class="answers-checkboxes-list">
        <CheckboxAnswer
          v-for="(answer, index) in props.componentData.answersList"
          :key="index"
          :answerText="answer.answerText"
          :isChecked="answer.isChecked ? true : false"
          :isDisable = "props.componentData.isComplete? true : false"
          :isRight="answer.isRight ? true : false"
          :isRightAlt="answer.isRightAlt ? true : false"
          :checkboxColor = "componentData.legendTextColor"
          @click="switchAnswer(index)"
          class="answers-checkboxes-list-iiem"
        />
      </ul>

      <ul v-if="props.componentData.answersButtonType === 'imageCheckboxes'" class="answers-image-checkboxes-list">
        <CheckboxImageAnswer
          v-for="(answer, index) in props.componentData.answersList"
          :key="index"
          :answerText="answer.answerText"
          :isChecked="answer.isChecked ? true : false"
          :isDisable = "props.componentData.isComplete? true : false"
          :isRight="answer.isRight ? true : false"
          :isRightAlt="answer.isRightAlt ? true : false"
          :checkboxColor = "componentData.legendTextColor"
          :imageURL = "answer.image.imageURL"
          @click="switchAnswer(index)"
          class="answers-checkboxeslist-image-iiem"
        />
      </ul>

      <div
        v-if="props.componentData.answersButtonType === 'buttons'"
        class="answers-buttons-list"
        :class="{ 'answers-buttons-list--fluid': props.componentData.responsiveColumns }"
      >
        <ButtonAnswer
          v-for="(answer, index) in props.componentData.answersList"
          :answerText="answer.answerText"
          :isChecked="answer.isChecked ? true : false"
          @click="switchAnswer(index)"
          class="answers-buttons-list-iiem"
        />
      </div>

      <div v-if="props.componentData.answersButtonType === 'imageHoverButtons'" class="answers-buttons-list">
        <ButtonAnswer
          v-for="(answer, index) in props.componentData.answersList"
          :answerText="answer.answerText"
          :isChecked="answer.isChecked ? true : false"
          :imageData=componentData.imagesData
          :imageURL = "answer.image.imageURL"
          @click="switchAnswer(index)"
          class="answers-buttons-list-iiem"
          @hover-enter="handleImageHover"
          @hover-leave="resetImage"
        />
      </div>

      <div 
        v-if="componentData.showLegend"
        v-html="legendSummaryText"
        class="answers-legend" 
      >

      </div>

    </div>
  </div>
</div>
</template>

<script setup>
// import { ref} from 'vue'
import ButtonAnswer from '@/components/contents/ButtonAnswer.vue'
import CheckboxAnswer from '@/components/contents/CheckboxAnswer.vue'
import CheckboxImageAnswer from '@/components/contents/CheckboxImageAnswer.vue'
import ContentImages from '@/components/contents/ContentImages.vue'
import ContentAnswersOnImage from '@/components/contents/ContentAnswersOnImage.vue'
import ContentText from '@/components/contents/ContentText.vue'
import { defineEmits, onMounted, ref, reactive, nextTick } from 'vue'
import { useGlobalStore } from '@/stores/globalStore'

const globalStore = useGlobalStore()

const emit = defineEmits(['action', 'chooseAction'])
import { computed } from 'vue'

const props = defineProps(['componentData', 'testStyle', 'step'])
const gridTemplateColumns = ref('')
const percentAnswerBlock = ref(null)

const reactiveImagesData = reactive({
  imagesData: props.componentData.answersButtonType === 'imageHoverButtons'
    ? JSON.parse(JSON.stringify(props.componentData.imagesData))
    : null
})

const originalImageURL = ref(props.componentData.answersButtonType === 'imageHoverButtons'
? reactiveImagesData.imagesData.imagesList[0]?.imageURL : '')

function handleImageHover(newURL) {
  reactiveImagesData.imagesData.imagesList[0].imageURL = newURL
}

function resetImage() {
  reactiveImagesData.imagesData.imagesList[0].imageURL = originalImageURL.value
}

// ВАЖНО: для responsiveColumns сетка задаётся ЦЕЛИКОМ в CSS (.answers-buttons-list--fluid),
// а не здесь. Через v-bind это не работает: значение v-bind-переменной вычисляется на корне
// компонента, где --answers-min-col ещё не объявлена, поэтому в неё намертво подставлялся
// запасной вариант 90px и брейкпоинты не срабатывали (на 375px выходило 3 колонки вместо 5).
if (props.componentData.columns) {
  gridTemplateColumns.value = `repeat(${props.componentData.columns}, minmax(0, 1fr))`
}
else {
  gridTemplateColumns.value = `repeat(2, minmax(0, 1fr))`
}

const legendSummaryText = computed(() => `<p>${props.componentData.legendText} <span style="color: ${props.componentData.legendTextColor};">${props.componentData.legendColoredText}</span>`)
const switchAnswer = (index) => {
  const selectedAnswer = props.componentData.answersList[index];
  // Обновляем URL изображения на основе выбранного ответа
  if (props.componentData.answersButtonType === 'imageHoverButtons') {
    if (selectedAnswer.image) { // Проверяем, что image существует
      reactiveImagesData.imagesData.imagesList[0].imageURL = selectedAnswer.image.imageURL; // Обновляем URL
      props.componentData.imagesData.imagesList[0].imageURL = selectedAnswer.image.imageURL;
    } else {
      return;
    }
  }

  // Вопросы ЦПРИН (scoreBranch) можно переотвечать: родитель возвращается кнопкой
  // «Предыдущий вопрос» именно чтобы изменить ответ (ТЗ-дополнение-2, п.5).
  if (props.componentData.isComplete && !props.componentData.scoreBranch) {
    return;
  }

  if (props.componentData.multiple) {
    selectedAnswer.isChecked = !selectedAnswer.isChecked;
  } else {
    props.componentData.answersList.forEach(answer => answer.isChecked = false);
    selectedAnswer.isChecked = true;

    if (selectedAnswer.action && selectedAnswer.action.clickAction) {
      emit('action', selectedAnswer.action);
    } else {
      emit('chooseAction', selectedAnswer.action);
    }
  }
}

const shuffleAnswers = () => {
  if (props.componentData.answersList) {
    for (let i = props.componentData.answersList.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [props.componentData.answersList[i], props.componentData.answersList[j]] = [props.componentData.answersList[j], props.componentData.answersList[i]];
    }
  }
}

const allUnchecked = computed(() => props.componentData.answersList.every(answer => !answer.isChecked))

onMounted(() => {
    if (props.componentData.doShuffle && allUnchecked.value) {
      shuffleAnswers();
    }

    if (props.componentData.answersList) {
      percentAnswerBlock.value = `${100/props.componentData.answersList.length}%`
      
    }
    
    
})


const buttonClick = (action) => {
  emit('action', action)
}
</script>

<style>

.answers-checkboxes-list{
  /* padding-top: 10px; */
  padding-left: 0;
  display: grid;
  /* grid-template-columns: repeat(2, minmax(0, 1fr)); */
  grid-template-columns: v-bind('gridTemplateColumns');
  column-gap: 40px;
  row-gap: 10px;
  justify-items: stretch;
  width: 100%;
  margin-top: 0.5em;
  margin-bottom: 0.5em;
}
.answers-image-checkboxes-list{
  padding-top: 20px;
  padding-left: 0;
  display: flex;
  justify-content: center;
  column-gap: 30px;
  row-gap: 10px;
  width: 80%;
}
.answers-buttons-list{
  /* padding-top: 20px; */
  padding-bottom: 30px;
  display: grid;
  grid-template-columns: v-bind('gridTemplateColumns');
  row-gap: 20px;
  column-gap: 40px;
  /* width: 800px; */
  justify-items: stretch;
  width: 90%;
}

/* Обычные текстовые ответы должны сжиматься внутри кнопки. На средней ширине
   уменьшаем боковые отступы, а на узкой панели используем одну колонку. */
.answers-buttons-list:not(.answers-buttons-list--fluid) .answers-buttons-list-iiem,
.answers-buttons-list:not(.answers-buttons-list--fluid) .answer-button {
  box-sizing: border-box;
  min-width: 0;
}
.answers-buttons-list:not(.answers-buttons-list--fluid) .answer-button {
  display: flex;
  align-items: center;
  width: 100%;
}
.answers-buttons-list:not(.answers-buttons-list--fluid) .answer-button-text {
  box-sizing: border-box;
  max-width: 100%;
  overflow-wrap: normal;
  word-break: normal;
}
@media screen and (max-width: 1000px) {
  .answers-buttons-list:not(.answers-buttons-list--fluid) .answer-button-text {
    padding-left: 12px;
    padding-right: 12px;
  }
}
@media screen and (max-width: 760px) {
  .answers-buttons-list:not(.answers-buttons-list--fluid) {
    grid-template-columns: minmax(0, 1fr);
    column-gap: 0;
    width: 100%;
  }
  .answers-buttons-list:not(.answers-buttons-list--fluid) .answer-button-text {
    width: 100%;
    padding-left: 16px;
    padding-right: 16px;
  }
}

/* --- Адаптивная раскладка кнопок (componentData.responsiveColumns) ---
   Включается только для шагов, где флаг явно проставлен в JSON (сейчас — ЦПРИН).
   Все селекторы ниже начинаются с .answers-buttons-list--fluid, поэтому на другие
   сценарии платформы эти правила не действуют вообще. */
.answers-buttons-list--fluid{
  --answers-min-col: 90px;
  /* Объявление стоит на том же элементе, что и --answers-min-col — только так var()
     подставляется с учётом брейкпоинтов (см. комментарий в script). */
  grid-template-columns: repeat(auto-fit, minmax(var(--answers-min-col), 1fr));
  column-gap: 12px;
  row-gap: 12px;
  width: 100%;
  box-sizing: border-box;
}
.answers-buttons-list--fluid .answers-buttons-list-iiem{
  box-sizing: border-box;
  width: 100%;
  /* stretch (а не center) — чтобы внутренний li занял всю высоту рамки,
     иначе текст прижимался к верху кнопки. */
  align-items: stretch;
}
/* Текст строго по центру кнопки — и по горизонтали, и по вертикали. */
.answers-buttons-list--fluid .answer-button{
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}
.answers-buttons-list--fluid .answer-button .answer-button-text{
  width: 100%;
}
/* Без min-width:0 grid-элемент не даёт колонке стать уже своего содержимого:
   колонка «распирается», и текст с большими паддингами вылезает за рамку кнопки. */
.answers-buttons-list--fluid .answers-buttons-list-iiem,
.answers-buttons-list--fluid .answer-button{
  min-width: 0;
}
/* Специфичность 0,3,0 — чтобы уверенно перебить scoped-стиль .answer-button-text
   из ButtonAnswer.vue (0,2,0) независимо от порядка стилей в бандле.
   Там жёстко задано padding-left/right 36px/35px — в узкой колонке это больше
   самой кнопки, из-за чего и ломалась вёрстка на телефоне. */
.answers-buttons-list--fluid .answer-button .answer-button-text{
  padding: 14px 6px;
  text-align: center;
  overflow-wrap: anywhere;
  line-height: 1.25;
}

@media screen and (max-width: 900px){
  .answers-buttons-list--fluid{
    --answers-min-col: 68px;
    column-gap: 8px;
    row-gap: 8px;
  }
  .answers-buttons-list--fluid .answer-button .answer-button-text{
    padding: 12px 4px;
    font-size: 14px;
  }
}
.right-side .content-text{
  margin-left: 5%;
  width: 95%;
}
.answers-buttons-list-iiem{
  min-height: 78px;
  border: 1px solid #787D7F;
  display: flex;
  align-items: center;
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 400;
  font-size: 19px;
  line-height: 23px;
  color: #121717;
  /* transition-duration: 300ms; */
  user-select: none;

  /* justify-self: stretch; */
}
.answers-checkboxes-list-iiem{
  padding-bottom: 10px;
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 600;
  font-size: 24px;
  line-height: 29px;
  color: #121717;  
}
.answers-checkboxeslist-image-iiem{
  padding-bottom: 25px;
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 600;
  font-size: 24px;
  line-height: 29px;
  color: #121717;
  max-width: v-bind('percentAnswerBlock');
  /* max-width: 250px; */
  max-height: 330px;
  width: 100%;
  height: 100%;
}
.flex-justify-center{
  display: flex;
  justify-content: center;
}
.content-answers{
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  /* flex-grow: 1; */
  width: 100%;
  max-width: 68vw;
  height: auto;
  margin-top: 20px;
}
.answers-hint-text{
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 400;
  font-size: 24px;
  line-height: 29px;
  text-align: center;
  color: #5735AC;
}

.answers-legend{
  width: 100%;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  column-gap: 10px;

  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 400;
  font-size: 20px;
  line-height: 24px;
  color: #121717;
}
.multi-wrapper{
  display: flex;
  width: 100%;
}
.right-side{
  display: flex;
  flex-direction: column;
  padding: 10px;
  box-sizing: border-box;
  width: 60%;
  justify-content: center;
}
.left-side{
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  padding-left: 0px;
  box-sizing: border-box;
  width: 40%;
}
.question-text{
  margin-top: 2vh;
}
.image-answers-wrapper{
  display: flex;
  justify-content: center;
}

@media screen and (max-width: 1300px){
  .content-answers{
    margin-top: 12px;
  }
  .answers-image-checkboxes-list{
    width: 100%;
    column-gap: 15px;
  }
  .answer-checkbox-text{
    font-size: 12px;
    line-height: 16px;
  }
}

/* Earlier single-column layout for ordinary text checkbox answers only. */
@media screen and (max-width: 1100px) {
  .content-answers .answers-checkboxes-list {
    grid-template-columns: minmax(0, 1fr);
    column-gap: 0;
  }
  .content-answers .answers-checkboxes-list > li {
    min-width: 0;
  }
  .content-answers .answers-checkboxes-list .answer-checkbox-text {
    min-width: 0;
    overflow-wrap: anywhere;
    word-break: normal;
  }
}

@media screen and (max-width: 1000px){
  .answers-image-checkboxes-list{
  flex-wrap: wrap;
  align-items: center;
}
}

@media screen and (max-width: 480px){
  .image-answers-wrapper{
    flex-grow: 20;
  }
  .answers-hint-text{
    font-size: 18px;
  }
  .answers-buttons-list{
    column-gap: 10px;    
    row-gap: 10px;
    /* grid-template-columns: v-bind(columnNumbers); */
    
  }
  .answers-buttons-list-iiem{
    font-size: 14px;
    word-wrap: break-word;
  }

  .answers-image-checkboxes-list{
    flex-direction: column;
    align-items: center;
  }
  .content-text{
    margin-left: 0;
  }

  .content-answers{
    max-width: 90vw;
  }
  /* */
  .multi-wrapper{
    flex-direction: column;
  }
  .left-side, .right-side {
    width: 100%;
  }

  .answers-checkboxes-list, .answers-buttons-list {
    grid-template-columns: 1fr;
    width: 100%;
    justify-items: center;
  }

  /* Правило выше схлопывает список в одну колонку (вертикальный список) — для
     обычных сценариев так и надо. Для ЦПРИН по ТЗ кнопки должны оставаться в
     строку, чтобы картинка+вопрос+ответы влезали в экран без прокрутки, поэтому
     возвращаем auto-fit. Селектор 0,2,0 перебивает 0,1,0 выше. */
  .answers-buttons-list.answers-buttons-list--fluid{
    --answers-min-col: 44px;
    grid-template-columns: repeat(auto-fit, minmax(var(--answers-min-col), 1fr));
    column-gap: 6px;
    row-gap: 6px;
    justify-items: stretch;
  }
  /* Общее правило ниже задаёт всем элементам списка width:99%, из-за чего строка
     вылезала на ~1px за правый край карточки. Для адаптивного варианта — ровно 100%. */
  .answers-buttons-list--fluid .answers-buttons-list-iiem{
    width: 100%;
    /* 78px на телефоне — избыточно высокая кнопка, из-за неё экран уходит в прокрутку. */
    min-height: 56px;
  }
  .answers-buttons-list--fluid .answer-button .answer-button-text{
    padding: 10px 3px;
    font-size: 11px;
    word-wrap: break-word;
  }

  .answers-checkboxes-list-iiem, .answers-checkboxeslist-image-iiem, .answers-buttons-list-iiem {
    width: 99%;
  }
  
  .answers-checkboxeslist-image-iiem {
    max-width: none;
  }
  .answers-image-checkboxes-list{
    flex-wrap: nowrap;
  }
}
</style>
