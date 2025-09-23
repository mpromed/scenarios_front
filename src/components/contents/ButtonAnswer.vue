<template>
  <div>
    <li
      v-if="!isButtonOnImage"
      class="answer-button"
      :class="{
        'answer-button-selected': isChecked,
        'answer-button-not-selected': !isChecked
      }"
      @mouseenter="() => emit('hover-enter', imageURL)"
      @mouseleave="() => emit('hover-leave')"
    >
      <div v-html="answerText" class="answer-button-text"></div>
    </li>

    <div v-if="isButtonOnImage"></div>
  </div>
</template>

<script setup>
const props = defineProps({
  isChecked: { type: Boolean, default: false },
  isDisable: { type: Boolean, default: false },
  isButtonOnImage: { type: Boolean, default: false },
  answerText: { type: String, default: '' },
  imageData: {type: Object, default: {}},
  imageURL: {type: String, default: ''}
})

const emit = defineEmits(['hover-enter', 'hover-leave'])
</script>

<style scoped>
/* Ответы кнопками */

.answer-button {
  /* min-height: 30px;
  width: 200px;
  border: 1px solid #787d7f;
  display: flex;
  align-items: center;
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 400;
  font-size: 19px;
  line-height: 23px;
  color: #121717;
  user-select: none; */
}
.answer-button-selected {
  /* background: #5735ac !important;
  color: #fff9f2 !important; */
}
.answer-button-not-selected {
  cursor: pointer;
}
/* .answer-button-not-selected:hover {
  scale: 105%;
} */
.answer-button-text {
  font-family: Comfortaa;
  font-weight: 500;
  font-size: 20px;
  line-height: 150%;
  letter-spacing: -0.01em;
  color: inherit;
  user-select: none;

  /* padding-top: 26px;
  padding-bottom: 26px;
  padding-left: 36px;
  padding-right: 35px; */
}

li {
  list-style: none;
  height: calc(100%) !important;
  width: 100%;
}

/* @media (min-width: 480px) {
  .answers-buttons-list-iiem:hover{
    background-color: #004B98;
    color: #FFFFFF;
  }
} */

@media screen and (max-width: 480px){
  .answer-button-text {
    padding-left: 5vw;
    padding-right: 5px;
    word-wrap: break-word;
  }
}
</style>
