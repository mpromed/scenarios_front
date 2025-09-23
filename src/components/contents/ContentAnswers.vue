<template>
  <div :class="{'multi-wrapper': componentData.isAnswersWithImage,
              'image-answers-wrapper': componentData.isAnswersOnImage}">

    <ContentAnswersOnImage :componentData=props.componentData @switchAnswer="switchAnswer"
      v-if="componentData.isAnswersOnImage" />
    <!-- <div>{{componentData}}</div> -->
    <div class="left-side" v-if="componentData.isAnswersWithImage">
      <ContentImages :componentData=reactiveImagesData.imagesData
        v-if="props.componentData.answersButtonType === 'imageHoverButtons'" />
      <ContentImages v-else :componentData=componentData.imagesData :step="step" />
    </div>
    <div :class="{'right-side': componentData.isAnswersWithImage}" class="flex-justify-center">
      <ContentText v-if="componentData.isAnswersWithImage && componentData.textData != undefined"
        :componentData=componentData.textData :testStyle="props.testStyle" />
      <div class="content-answers">

        <div v-if="props.componentData.hints">
          <div v-html="props.componentData.hintText" class="answers-hint-text"></div>
        </div>

        <div class="absolute-answer-text">{{componentData.textAnswer}}</div>
        <div v-if="componentData.descriptionAnswer" class="absolute-answer-description">{{componentData.descriptionAnswer}}</div>

        <ul v-if="props.componentData.answersButtonType === 'checkboxes'" class="answers-checkboxes-list">
          <CheckboxAnswer v-for="(answer, index) in props.componentData.answersList" :key="index"
            :answerText="answer.answerText" :isChecked="answer.isChecked ? true : false"
            :isDisable="props.componentData.isComplete? true : false" :isRight="answer.isRight ? true : false"
            :isRightAlt="answer.isRightAlt ? true : false" :checkboxColor="componentData.legendTextColor"
            @click="switchAnswer(index)" class="answers-checkboxes-list-iiem" />
        </ul>

        <ul v-if="props.componentData.answersButtonType === 'imageCheckboxes'" class="answers-image-checkboxes-list">
          <CheckboxImageAnswer v-for="(answer, index) in props.componentData.answersList" :key="index"
            :answerText="answer.answerText" :isChecked="answer.isChecked ? true : false"
            :isDisable="props.componentData.isComplete? true : false" :isRight="answer.isRight ? true : false"
            :isRightAlt="answer.isRightAlt ? true : false" :checkboxColor="componentData.legendTextColor"
            :imageURL="answer.image.imageURL" @click="switchAnswer(index)" class="answers-checkboxeslist-image-iiem" />
        </ul>

        <div v-if="props.componentData.answersButtonType === 'buttons'" class="answers-buttons-list">
          <ButtonAnswer v-for="(answer, index) in props.componentData.answersList" :key="answer.answerText"
            :answerText="answer.answerText" :isChecked="answer.isChecked ? true : false" @click="switchAnswer(index)"
            class="answers-buttons-list-iiem" />
        </div>

        <div v-if="props.componentData.answersButtonType === 'imageHoverButtons'" class="answers-buttons-list">
          <ButtonAnswer v-for="(answer, index) in props.componentData.answersList" :key="answer.answerText"
            :answerText="answer.answerText" :isChecked="answer.isChecked ? true : false"
            :imageData=componentData.imagesData :imageURL="answer.image.imageURL" @click="switchAnswer(index)"
            class="answers-buttons-list-iiem" @hover-enter="handleImageHover" @hover-leave="resetImage" />
        </div>

        <div v-if="componentData.showLegend" v-html="legendSummaryText" class="answers-legend">

        </div>

        <div id="check" ref="answerMark"></div>
      </div>

    </div>
  </div>

  <div v-if="showModalWithButton" class="modal-with-button">
    <div class="modal-with-button-container">
      <div class="modal-with-button-left">
        <img :src="currentModalImage.imageURL" alt="">
      </div>
      <div class="modal-with-button-right">
        <div class="modal-with-button-text" v-html="currentModalText">

        </div>
        <div class="modal-with-footer">
          <div class="modal-with-button-btn" @click="buttonOnModalClick(currentModalAction)">
            Дальше
            <div class="modal-with-img-next">
              <img src="@/assets/images/arrowNext.svg" alt="" >
            </div>
          </div>
          
          
        </div>
        
      </div>
    </div>
  </div>

</template>

<script setup>
import { defineEmits, onMounted, ref, reactive, nextTick, computed, watch } from 'vue'
import ButtonAnswer from '@/components/contents/ButtonAnswer.vue'
import CheckboxAnswer from '@/components/contents/CheckboxAnswer.vue'
import CheckboxImageAnswer from '@/components/contents/CheckboxImageAnswer.vue'
import ContentImages from '@/components/contents/ContentImages.vue'
import ContentAnswersOnImage from '@/components/contents/ContentAnswersOnImage.vue'
import ContentText from '@/components/contents/ContentText.vue'
import { useGlobalStore } from '@/stores/globalStore'

const globalStore = useGlobalStore()

const emit = defineEmits(['action', 'chooseAction'])

const props = defineProps(['componentData', 'testStyle', 'step'])

// const answerMark = ref(null)

// watch(answerMark.value, async (newMark, oldMark) => {
//   console.log(8987987);

//   if (!newMark.value) {
//     console.log(77777, newMark.value);

//   }
// })


//absolute
const absoluteTop = computed(() => props.componentData.absolutePositionTop+'px')
const absoluteLeft = computed(() => props.componentData.absolutePositionLeft+'px')

const showModalWithButton = ref(false)
const currentModalImage = ref("")
const currentModalText = ref("")
const currentModalAction = ref("")
//--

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

if (props.componentData.columns) {
  gridTemplateColumns.value = `repeat(${props.componentData.columns}, minmax(0, 1fr))`
}
else {
  gridTemplateColumns.value = `repeat(2, minmax(0, 1fr))`
}

const legendSummaryText = computed(() => `<p>${props.componentData.legendText} <span style=" color: ${props.componentData.legendTextColor};">${props.componentData.legendColoredText}</span>`)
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

  if (props.componentData.isComplete) {
    return;
  }

  //------------------------------
  if (selectedAnswer.isModalWithButton) {
    currentModalImage.value = selectedAnswer.modalImage
    currentModalText.value = selectedAnswer.modalText
    currentModalAction.value = selectedAnswer.actionOnModalButton
    showModalWithButton.value = true
    return
  }
  //----------------------------------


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
    [props.componentData.answersList[i], props.componentData.answersList[j]] =
    [props.componentData.answersList[j], props.componentData.answersList[i]];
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

  globalStore.isCheckboxLoaded = true
})

const buttonClick = (action) => {
  emit('action', action)
}

const buttonOnModalClick = (action) => {
  if (action.name==="moveToStep") {
    showModalWithButton.value = false
    emit('action', action)
  }

  if (action.name==="closeModalWarning") {
    showModalWithButton.value = false
  }

}

</script>

<style>
  .answers-checkboxes-list {
    display: flex;
    flex-direction: column;
    width: 100%;
    row-gap: 7px;
    padding: 0;
    margin: 0;
    margin-top: 13px;

    /* padding-left: 0;
  display: grid;
  grid-template-columns: v-bind('gridTemplateColumns');
  column-gap: 40px;
  row-gap: 10px;
  justify-items: stretch;
  width: 100%;
  margin-top: 0.5em;
  margin-bottom: 0.5em; */
  }

  .answers-image-checkboxes-list {
    padding-top: 20px;
    padding-left: 0;
    display: flex;
    justify-content: center;
    column-gap: 30px;
    row-gap: 10px;
    width: 80%;
  }

  .answers-buttons-list {
    display: flex;
    flex-direction: column;
    width: 100%;
    row-gap: 18px;
    margin-top: 13px;



    /* padding-bottom: 30px;
  display: grid;
  grid-template-columns: v-bind('gridTemplateColumns');
  row-gap: 20px;
  column-gap: 40px;  
  justify-items: stretch;
  width: 90%; */
  }

  .right-side .content-text {
    margin-left: 5%;
    width: 95%;
  }

  .answers-buttons-list-iiem {
    min-height: 130px;
    border-radius: 10px;
    padding-top: 25px;
    padding-bottom: 14px;
    padding-left: 30px;
    padding-right: 30px;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.66);
    color: rgba(0, 0, 0, 0.8);
    cursor: pointer;
    user-select: none;

    /* min-height: 78px;
  border: 1px solid #787D7F;
  display: flex;
  align-items: center;
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 400;
  font-size: 19px;
  line-height: 23px;
  color: #121717;
  user-select: none;   */
  }

  .absolute-answer-text {
    width: 100%;
    margin-left: 15px;
    /* margin-bottom: 13px; */

    font-family: 'Comfortaa';
    font-weight: 700;
    font-size: 30px;
    line-height: 120%;
    letter-spacing: -0.01em;
    color: rgba(0, 0, 0, 0.8);
  }

  .absolute-answer-description{
    margin-left: 15px;
    width: 100%;
    font-family: Comfortaa;
    font-weight: 400;
    font-style: Regular;
    font-size: 24px;
    line-height: 146%;
    letter-spacing: -1.1%;
    color: #004A94;
  }

  .answers-checkboxes-list-iiem {
    display: flex;
    align-items: center;
    border-radius: 10px;
    width: 100%;
    height: 60px;
    background: rgba(255, 255, 255, 0.66);
    padding-left: 20px;
    padding-right: 10px;
    box-sizing: border-box;

    /* padding-bottom: 10px;
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 600;
  font-size: 24px;
  line-height: 29px;
  color: #121717;   */
  }

  .answers-checkboxeslist-image-iiem {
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

  .flex-justify-center {
    display: flex;
    justify-content: center;
  }

  .content-answers {
    position: absolute;
    /* top: v-bind('absoluteTop');
  left: v-bind('absoluteLeft'); */

    top: 287px;
    left: 1187px;

    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    width: 573px;
    height: auto;
    padding-top: 30px;
    padding-left: 33px;
    padding-right: 33px;
    padding-bottom: 30px;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.66);
    border-radius: 20px;

    /* display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 68vw;
  height: auto;
  margin-top: 20px; */
  }

  .answers-hint-text {
    font-family: 'Montserrat';
    font-style: normal;
    font-weight: 400;
    font-size: 24px;
    line-height: 29px;
    text-align: center;
    color: #5735AC;
  }

  .answers-legend {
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

  .multi-wrapper {
    display: flex;
    width: 100%;
  }

  .right-side {
    display: flex;
    flex-direction: column;
    padding: 10px;
    box-sizing: border-box;
    width: 60%;
    justify-content: center;
  }

  .left-side {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 10px;
    padding-left: 0px;
    box-sizing: border-box;
    width: 40%;
  }

  .question-text {
    margin-top: 2vh;
  }

  .image-answers-wrapper {
    display: flex;
    justify-content: center;
  }

  .modal-with-button {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1;
  }

  .modal-with-button-container {
    display: flex;              
    border-radius: 20px;
    width: 956px;
    height: 388px;
    background: #FFFFFF;
  }

  .modal-with-button-left{
    display: flex;
    justify-content: center;
    align-items: center;
    width: 35%;
    height: 100%;
  }

  .modal-with-button-right{
    display: flex;
    flex-direction: column;
    width: 65%;
    height: 100%;
    padding-left: 36px;
    padding-right: 60px;
    box-sizing: border-box;
  }

  .modal-with-button-text{
    font-family: Comfortaa;
    font-weight: 500;
    font-size: 24px;
    line-height: 150%;
    letter-spacing: -0.01em;
    color: #000;
    margin-top: 50px;
  }

  .modal-with-footer{
    display: flex;
    flex-direction: column;
    justify-content: end;
    flex-grow: 1;
  }
  .modal-with-button-btn{
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 100px;
    width: 297px;
    height: 66px;    
    background: #004a94;
    font-family: Comfortaa;
    font-weight: 500;
    font-size: 24px;
    line-height: 150%;
    letter-spacing: -0.01em;
    color: #fff;
    cursor: pointer;
    margin-bottom: 60px;
  }

  .modal-with-img-next{
    width: 41px;
    margin-left: 60px;
  }

  @media screen and (max-width: 1300px) {
    .content-answers {
      margin-top: 12px;
    }

    .answers-image-checkboxes-list {
      width: 100%;
      column-gap: 15px;
    }

    .answer-checkbox-text {
      font-size: 12px;
      line-height: 16px;
    }
  }

  @media screen and (max-width: 1000px) {
    .answers-image-checkboxes-list {
      flex-wrap: wrap;
      align-items: center;
    }
  }

  @media screen and (max-width: 480px) {
    .image-answers-wrapper {
      flex-grow: 20;
    }

    .answers-hint-text {
      font-size: 18px;
    }

    .answers-buttons-list {
      column-gap: 10px;
      row-gap: 10px;
      /* grid-template-columns: v-bind(columnNumbers); */

    }

    .answers-buttons-list-iiem {
      font-size: 14px;
      word-wrap: break-word;
    }

    .answers-image-checkboxes-list {
      flex-direction: column;
      align-items: center;
    }

    .content-text {
      margin-left: 0;
    }

    .content-answers {
      max-width: 90vw;
    }

    /* */
    .multi-wrapper {
      flex-direction: column;
    }

    .left-side,
    .right-side {
      width: 100%;
    }

    .answers-checkboxes-list,
    .answers-buttons-list {
      grid-template-columns: 1fr;
      width: 100%;
      justify-items: center;
    }

    .answers-checkboxes-list-iiem,
    .answers-checkboxeslist-image-iiem,
    .answers-buttons-list-iiem {
      width: 99%;
    }

    .answers-checkboxeslist-image-iiem {
      max-width: none;
    }

    .answers-image-checkboxes-list {
      flex-wrap: nowrap;
    }
  }
</style>
