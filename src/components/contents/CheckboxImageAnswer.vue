<template>
  <li>
    <div class="answer-checkbox">
      <img :src="imageURL" class="answer-checkbox-image">
      <div class="bottom-caption">
        <div class="answer-checkbox-container">
          <div
            :class="{
              'white-checkbox': !isChecked,
              'purple-checkbox': isChecked||(isDisable&&isRight),
              'cursor-pointer': !isDisable,
              'alt-checkbox': isDisable&&isRightAlt
            }"
            class="answer-checkbox-rectangle"
            @touchstart="handleTouchStart"
            @touchend="handleTouchEnd"
            @click="handleClick"
          >
            <img v-if="isChecked" src="@/assets/images/answerCheckMark.svg" alt="check mark" />
          </div>
        </div>

        <div
          v-html="answerText"
          :class="{ 'cursor-pointer': !isDisable }"
          class="answer-checkbox-text"
          @touchstart="handleTouchStart"
          @touchend="handleTouchEnd"
          @click="handleClick"
        ></div>
      </div>
    </div>
  </li>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  isChecked: { type: Boolean, default: false },
  isDisable: { type: Boolean, default: false },
  answerText: { type: String, default: '' },
  isRight: { type: Boolean, default: false },
  isRightAlt: { type: Boolean, default: false },
  checkboxColor: { type: String, default: '#2ea809'},
  imageURL: {type: String, default: ''}
})

const emit = defineEmits(['click'])

const touchStartTime = ref(0)
const touchStartPos = ref({ x: 0, y: 0 })

const handleTouchStart = (event) => {
  if (props.isDisable) return
  
  touchStartTime.value = Date.now()
  touchStartPos.value = {
    x: event.touches[0].clientX,
    y: event.touches[0].clientY
  }
  
  // Предотвращаем скролл при касании
  event.preventDefault()
}

const handleTouchEnd = (event) => {
  if (props.isDisable) return
  
  const touchEndTime = Date.now()
  const touchDuration = touchEndTime - touchStartTime.value
  
  const touchEndPos = {
    x: event.changedTouches[0].clientX,
    y: event.changedTouches[0].clientY
  }
  
  const touchDistance = Math.sqrt(
    Math.pow(touchEndPos.x - touchStartPos.value.x, 2) + 
    Math.pow(touchEndPos.y - touchStartPos.value.y, 2)
  )
  
  // Если касание было коротким и не было движения - это клик
  if (touchDuration < 500 && touchDistance < 10) {
    event.preventDefault()
    emit('click')
  }
}

const handleClick = (event) => {
  if (props.isDisable) return
  emit('click')
}
</script>

<style scoped>
li {
  list-style-type: none;
}

/* Ответы чекбоксами */
.bottom-caption{
  display: flex;
  align-items: center;
  margin-top: 9px;
  flex-grow: 1;
  
}
.disable-element{
  pointer-events: none;
}

.answer-checkbox {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.answer-checkbox-container {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.answer-checkbox-rectangle {
  width: 25px;
  height: 25px;        
  border: 1px solid #121713;
  border-radius: 3px;
  position: relative;
}
.cursor-pointer {
  cursor: pointer;
}
.white-checkbox {
  background: #ffffff;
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
  font-size: 17px;
  line-height: 20px;
  color: #121717;
  padding-left: 25px;
  user-select: none;
}
.answer-checkbox-image{
  max-height: 300px;
}

@media screen and (max-width: 1300px){
  .answer-checkbox-text{
    font-size: 14px;
    line-height: 17px;
    padding-left: 0;
  }
  /* .answer-checkbox-rectangle {
    width: 20px;
    height: 20px;
  } */
}

@media screen and (max-width: 480px){
  .answer-checkbox-image{
    /* max-height: 28vh;
    max-width: 28vh; */
  }
  .answer-checkbox-rectangle {
    width: 20px;
    height: 20px;
    z-index: 0;
    display: flex;
    justify-content: start;
  }
  .answer-checkbox-rectangle img {
    width: 20px;
    height: 20px;
    z-index: 1;
  }
  .answer-checkbox-text{
    font-size: 16px;
    padding-left: 10px;
  }
}
</style>
