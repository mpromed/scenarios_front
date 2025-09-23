<template>
  <li>
    <div class="answer-checkbox">
      <div class="answer-checkbox-container">
        <div
          :class="{
            'white-checkbox': !isChecked||(isDisable&&isRight),
            // 'purple-checkbox': isChecked||(isDisable&&isRight),
            'cursor-pointer': !isDisable,
            'alt-checkbox': isDisable&&isRightAlt
          }"
          class="answer-checkbox-rectangle"
          @click="handleClick"
        >
          <img v-if="isChecked" src="@/assets/images/answerCheckMarkRedHat.svg" alt="check mark" />
        </div>
      </div>

      <div
        v-html="answerText"
        :class="{ 'cursor-pointer': !isDisable }"
        class="answer-checkbox-text"
        @click="handleClick"
      ></div>
    </div>
  </li>
</template>

<script setup>
const props = defineProps({
  isChecked: { type: Boolean, default: false },
  isDisable: { type: Boolean, default: false },
  answerText: { type: String, default: '' },
  isRight: { type: Boolean, default: false },
  isRightAlt: { type: Boolean, default: false },
  checkboxColor: { type: String, default: '#2ea809'}
})

const emit = defineEmits(['click'])

const handleClick = (event) => {
  if (props.isDisable) return
  emit('click')
}
</script>

<style scoped>
img {
  width: 80% !important;
  margin-left: 2px;
  margin-bottom: 2px;
  margin-right: auto;
}
li {
  list-style-type: none;
}

/* Ответы чекбоксами */
.disable-element{
  pointer-events: none;
}

.answer-checkbox {
  display: flex;
}
.answer-checkbox-container {
  display: flex;
  align-items: center;
}
.answer-checkbox-rectangle {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 25px;
  height: 25px;        
  border: 1px solid #00ADD9;
  border-radius: 4px;
  position: relative;
  background-color: #D9D9D9;
}
.cursor-pointer {
  cursor: pointer;
}
.white-checkbox {
  background-color: #D9D9D9;
}
.purple-checkbox {
  background: #5735AC;
}
.alt-checkbox {
  background: v-bind(checkboxColor);
}
.answer-check-mark {
  position: absolute;
}
.answer-checkbox-text {
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 400;
  font-size: 18px;
  line-height: 22px;
  color: #121717;
  padding-left: 25px;
  user-select: none;
}

@media screen and (max-width: 480px){
  /* .answer-checkbox-rectangle {
    width: 20px;
    height: 20px;
  } */
  .answer-checkbox-text{
    font-size: 16px;
    padding-left: 10px;
  }
  img {
    margin-top: 5px;
    margin-left: 3px;
}
}
</style>
