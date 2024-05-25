<template>
<div class="feedback-wrapper">
    <div class="stars-section" v-if="props.componentData.showStars">
        <div v-html="props.componentData.starsDescription" class="stars-text"></div>
        <div class="rating">
            <span v-for="star in 5" :key="star" class="star-container"
                @mouseover="hoverIndex = star, isHover = true"
                @mouseleave="hoverIndex = rating, isHover = false"
                @click="setRating(star)">
                <img v-if="star <= rating && !isHover" src="@/assets/images/filled_star.svg" class="star"/>
                <img v-else-if="star <= hoverIndex && isHover" src="@/assets/images/filled_star.svg" class="star"/>
                <img v-else src="@/assets/images/empty_star.svg" class="star"/>
            </span>
        </div>
    </div>
    <div class="text-section" v-if="props.componentData.showText">
        <div v-html="props.componentData.text" class="stars-text"></div>
        <textarea v-model="props.componentData.feedbackText" type="text" class="feedback-input"></textarea>
    </div>
</div>
</template>

<script setup>
import FilledStar from '@/assets/images/filled_star.svg'
import { Star } from '@element-plus/icons-vue'
import { ref } from 'vue'

const props = defineProps(['componentData', 'testStyle'])

const rating = ref(0) // Эта переменная будет хранить оценку
const hoverIndex = ref(0) // Эта переменная будет хранить индекс звезды при наведении
const isHover = ref(false)
props.componentData.feedbackText = ""
// Функция для установки оценки
const setRating = (newRating) => {
    isHover.value = false
    if(newRating == rating.value){
        rating.value = 0
    } else {
        rating.value = newRating
    }
    props.componentData.rating = rating.value
console.log(rating.value)
}

console.log(props.componentData)
</script>

<style>
.stars-section{
    display: flex;
    align-items: center;
    justify-content: start;
    width: 100%;
}
.stars-text {
    font-family: "Montserrat", sans-serif;
    min-width: 130px;
}
.text-section{
    margin-top: 2vh;
    display: flex;
}
.rating{
    display: flex;
    width: 40%;
    margin-left: 3vw;
}
.star {
    width: 4vw;
    height: 4vw;
}
.feedback-input{
    margin-left: 3vw;
    width: 56vw;
    height: 15vh;
    padding: 2vw;
    overflow: hidden;
    resize: none; /* Убрать возможность изменения размеров пользователем */
}

@media screen and (max-width: 480px){
.stars-section{
    flex-direction: column;
    align-items: start;
}
.text-section{
    flex-direction: column;
    align-items: start;
}
.feedback-input{
    margin-top: 2vh;
    margin-left: auto;
    margin-right: auto;
    width: 88vw;
    height: 25vh;
    padding: 2vw;
    background: #F0F0F0;

}
.rating{
    width: auto;
    margin-top: 2vh;
    margin-left: auto;
    margin-right: auto;
}
.star {
    width: 14vw;
    height: 14vw;
}
}
</style>