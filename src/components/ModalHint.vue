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
          
          <div class="modal-hint-item-wrapper">
            <ul>
              <li v-for="answer, index in collection.selectedAnswers" :key="index" class="modal-hint-item">
                {{ answer.answerText }}
              </li>
            </ul>
          </div>
        </div>

        

      </div>
      <div v-if="modalHintData.modalHintDescription" v-html="props.modalHintData.modalHintDescription" class="modal-hint-description"></div>

      <div class="modal-hint-button-wrapper">
        <button
          @click="closeModalHint"
          class="modal-hint-button"
        >
          Понятно
        </button>
      </div>
      
    </div>

    
  </div>
</template>

<script setup>
import { defineEmits, onMounted } from 'vue'

const props = defineProps(['modalHintData'])
const emits = defineEmits(['closeModalHint'])

onMounted(() => {
  props.modalHintData.answerCollections.forEach(collection => {
    collection.selectedAnswers.sort((a, b) => a.id - b.id) // sort selectedAnswers by id
  })
})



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
  justify-content: start;
  align-items: center;

  width: 658;
  height: 381;
  border-radius: 20px;

  /* width: 1000px; */
  background-color: #FEF5E4;
  /* border: 2px solid #FF8A00; */

  max-height: 95%;
  padding-top: 55px;
  padding-bottom: 40px;
  padding-left: 100px;
  padding-right: 100px;
  box-sizing: border-box;
  overflow-y: auto;
}
.modal-hint-collections-list{
  width: 100%;
  min-height: calc(100% - 164px);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}
.modal-hint-header{
  font-family: Comfortaa;
  font-weight: 500;
  font-style: Medium;
  font-size: 32px;
  line-height: 150%;
  letter-spacing: -1.1%;
  text-align: center;
  color: #000000;

  /* font-family: Inter;
  font-size: 32px;
  font-weight: 600;
  line-height: 38.73px; */
}
.modal-hint-item-wrapper{
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-bottom: 35px;
  margin-top: 18px;
}
.modal-hint-item{
  font-family: Comfortaa;
  font-weight: 500;
  font-style: Medium;
  font-size: 24px;
  line-height: 150%;
  letter-spacing: -1.1%;
  color: #000000;

  /* font-family: Inter;
  font-size: 24px;
  font-weight: 400;
  line-height: 29.05px;
  text-align: left;   */
}
.modal-hint-description{
  width: 100%;
  margin-top: 45px;
  text-align: left;

  font-family: Comfortaa;
  font-weight: 500;
  font-style: Medium;
  font-size: 24px;
  line-height: 150%;
  letter-spacing: -1.1%;
  color: #000000;

  /* font-family: Inter;
  font-size: 20px;
  font-weight: 400;
  line-height: 24.2px;
  text-align: left;
  color: #274470; */
}
.modal-hint-button-wrapper{
  margin-top: 40px;
  flex-grow: 1;
}
.modal-hint-button{
  width: 240px;
  height: 66px;
  border-radius: 100px;

  /* width: 314px;
  height: 49px;
  border-radius: 2px 0px 0px 0px;
  opacity: 0px; */

  background: #004A94;
  color: #FFFFFF;
  cursor: pointer;

  font-family: Comfortaa;
  font-weight: 500;
  font-style: Medium;
  font-size: 24px;
  line-height: 150%;
  letter-spacing: -1.1%;

  /* font-family: Inter;
  font-size: 20px;
  font-weight: 400;
  line-height: 24.2px; */
  
}

@media screen and (max-width: 1300px){
  .modal-hint-header{
    font-size: 28px;
    font-weight: 600;
    line-height: 33px;
  }
  .modal-hint-item{
    font-size: 20px;
    line-height: 25px;
  }
}

@media screen and (max-width: 480px){
  .modal-hint{
    width: 90%;
    /* height: 95%; */
    height: auto;
    padding-left: 25px;
    padding-right: 25px;
  }
  .modal-hint-header{  
  font-size: 16px;
  line-height: 19.36px;
}
.modal-hint-item-wrapper{
  margin-bottom: 18px;
}
.modal-hint-item{
  font-family: Inter;
  font-size: 12px;
  line-height: 14.52px;
}
.modal-hint-description{
  margin-top: 18px;
  font-size: 12px;
  line-height: 14.52px;
}
.modal-hint-button-wrapper{
  margin-top: 30px;
}
.modal-hint-button{
  width: 260px;
  height: 49px;
  
  font-size: 14px;
  line-height: 16.94px;

}
}

</style>
