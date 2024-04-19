<template>
  <div class="modal-hint-wrapper">
    <div class="modal-hint">
      <div
        v-for="(collection, index) in props.modalHintData.answerCollections"
        :key="index"
        class="modal-hint-collections-list"
      >
        <div>
          <div class="modal-hint-header">
            {{ collection.collectionName }}
          </div>
          
          <div
            v-for="answer in collection.selectedAnswers"
            :key="answerId"
          >
            {{ answer.answerText }}
          </div>
        </div>

        

      </div>
      <div v-html="props.modalHintData.modalHintDescription" class="modal-hint-description"></div>

      <button
        @click="closeModalHint"
        class="modal-hint-button"
      >
        Принимаю
      </button>
    </div>

    
  </div>
</template>

<script setup>
import { defineEmits } from 'vue'
const props = defineProps(['modalHintData'])
const emits = defineEmits(['closeModalHint'])

const closeModalHint = () => {
  emits('closeModalHint')
}
</script>

<style>
.modal-hint-wrapper{
  display: flex;
  justify-content: center;
  align-items: center;
  position: fixed;
  width: 100%;
  height: 100vh;
  z-index: 10;
}
.modal-hint{
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 1000px;
  height: 580px;
  background-color: #FFF5E4;

  border: 2px solid #FF8A00
}
.modal-hint-collections-list{
  display: flex;
  flex-direction: column;
}
.modal-hint-header{
  font-family: Inter;
  font-size: 32px;
  font-weight: 600;
  line-height: 38.73px;
  text-align: center;
}
.modal-hint-description{

}
.modal-hint-button{
  width: 314px;
  height: 49px;
  top: 897px;
  border-radius: 2px 0px 0px 0px;
  opacity: 0px;
  background: #224A81;
  color: #FFFFFF;
  cursor: pointer;
}
</style>
