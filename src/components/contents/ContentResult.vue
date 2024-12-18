<template>
<div class="result">
    <!-- <span class="result-title">Ваш результат</span> -->
    <div class="result-item" :style="{ fontSize: props.componentData.FontSize + 'px', fontWeight: props.componentData.FontBold ? 'bold' : 'normal' }">
        <span class="text">Дано ответов:</span>
        <span class="number">{{ globalStore.rightAnswers + globalStore.wrongAnswers }}</span>
    </div>
    <div class="result-item" :style="{ fontSize: props.componentData.FontSize + 'px', fontWeight: props.componentData.FontBold ? 'bold' : 'normal' }">
        <span class="text">Допущено ошибок:</span>
        <span class="number">{{ globalStore.wrongAnswers }}</span>
    </div>
    <div class="result-item" :style="{ color: props.componentData.textColor, fontSize: props.componentData.FontSize + 'px', fontWeight: props.componentData.FontBold ? 'bold' : 'normal' }">
        <span class="text">Процент верных ответов:</span>
        <span class="number">{{ result }}%</span>
    </div>
    <div class="result-image">
        <img v-if="result >= 86" src="@/assets/images/1-result.svg" />
        <img v-if="result >= 51 && result <= 85" src="@/assets/images/2-result.svg" />
        <img v-if="result <= 50" src="@/assets/images/3-result.svg" />
    </div>
</div>
</template>

<script setup>
import {useGlobalStore} from '@/stores/globalStore.js'

const props = defineProps(['componentData'])

const globalStore = useGlobalStore()
const result = ((globalStore.rightAnswers / (globalStore.rightAnswers + globalStore.wrongAnswers))*100).toFixed(0)

</script>

<style>

.result {
  display: flex;
  flex-direction: column;
  margin-left: auto;
  margin-right: auto;
  width: 26vw;
  margin-top: 2vh;
}

.result-item {
  display: flex;
  justify-content: space-between; /* Разделяет текст и число */
  align-items: center; /* Центрирует элементы по вертикали */
  width: 100%; /* Занимает всю ширину родительского контейнера */
  font-size: 20px !important;
  font-family: 'Inter', sans-serif;
  margin-top: 2vh;
}
.result-image{
    margin-right: auto;
    margin-left: auto;
    width: 50%;
    margin-top: 6vh;
}

.result-image img{
    margin-right: auto;
    margin-left: auto;
    width: 100%;
}

.result-title{
    margin-left: auto;
    margin-right: auto;
    font-size: 24px;
    font-family: "Inter", sans-serif;
    margin-top: 4vh;
    margin-bottom: 4vh;
}

.text {
  text-align: left; /* Выравнивание текста влево */
  font-family: 'Montserrat', sans-serif;
}

.number {
  text-align: right; /* Выравнивание чисел вправо */
  font-family: 'Montserrat', sans-serif;
}

@media screen and (max-width: 480px){
.result {
  display: flex;
  flex-direction: column;
  margin-left: auto;
  margin-right: auto;
  width: 90vw;
  margin-top: 2vh;
}

.result-image{
    margin-right: none;
    margin-left: none;
    width: 90vw;
    margin-top: 0;
    /* margin-top: -6vh;
    margin-bottom: 10vh; */
}

.result-image img{
    margin-right: none;
    margin-left: none;
}

}
</style>