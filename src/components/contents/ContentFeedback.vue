<template>
<div class="feedback-wrapper">
    <!-- Старый формат: одна звёздная шкала + один текст. Оставлен как есть для
         остальных сценариев платформы, где этот компонент уже мог использоваться. -->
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

    <!-- Новый формат: анкета из N вопросов-шкал 1-5 + текстовое поле пожеланий. -->
    <div class="survey-questions" v-if="Array.isArray(props.componentData.questions) && props.componentData.questions.length">
        <div class="survey-question" v-for="q in props.componentData.questions" :key="q.key">
            <div v-html="q.label" class="survey-question-label"></div>
            <div class="survey-scale">
                <button
                    type="button"
                    v-for="n in 5"
                    :key="n"
                    class="survey-scale-item"
                    :class="{ 'survey-scale-item--active': ratings[q.key] === n }"
                    @click="setSurveyRating(q.key, n)"
                >{{ n }}</button>
            </div>
        </div>
        <div class="survey-wishes" v-if="props.componentData.wishesLabel">
            <div v-html="props.componentData.wishesLabel" class="survey-question-label"></div>
            <textarea v-model="wishesText" class="feedback-input survey-wishes-input"></textarea>
        </div>
    </div>
</div>
</template>

<script setup>
import FilledStar from '@/assets/images/filled_star.svg'
import { Star } from '@element-plus/icons-vue'
import { reactive, ref, watch } from 'vue'

const props = defineProps(['componentData', 'testStyle'])

const rating = ref(0)
const hoverIndex = ref(0)
const isHover = ref(false)
props.componentData.feedbackText = ""

const setRating = (newRating) => {
    isHover.value = false
    if(newRating == rating.value){
        rating.value = 0
    } else {
        rating.value = newRating
    }
    props.componentData.rating = rating.value
}

// Новый формат опроса: ratings — {questionKey: 1..5}, пишем сразу в componentData,
// чтобы sendFeedback() в MainGame.vue мог прочитать их так же, как rating/feedbackText.
const ratings = reactive({})
props.componentData.ratings = ratings

const wishesText = ref('')
watch(wishesText, (v) => { props.componentData.wishesText = v })

const setSurveyRating = (key, value) => {
    ratings[key] = ratings[key] === value ? 0 : value
}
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

.survey-questions{
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
}
.survey-question-label{
    font-family: "Montserrat", sans-serif;
    margin-bottom: 8px;
}
.survey-scale{
    display: flex;
    gap: 10px;
}
.survey-scale-item{
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid #d0d0d0;
    background: #fff;
    font-family: "Montserrat", sans-serif;
    font-size: 16px;
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
}
.survey-scale-item:hover{
    border-color: #14b8c4;
}
.survey-scale-item--active{
    background: #14b8c4;
    border-color: #14b8c4;
    color: #fff;
}
.survey-wishes-input{
    margin-left: 0;
    width: 100%;
    /* .feedback-input задаёт padding: 2vw, и без border-box он прибавлялся К 100% —
       поле вылезало за колонку (818px внутри 760px), и у окна анкеты появлялся
       горизонтальный скролл. Правило только для анкеты: у старого формата
       обратной связи своя ширина в vw, его не трогаем. */
    box-sizing: border-box;
}

@media screen and (max-width: 480px){
.survey-scale-item{
    width: 38px;
    height: 38px;
    font-size: 14px;
}
.survey-scale{
    gap: 6px;
}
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

/* Мобильное правило .feedback-input задаёт width: 88vw — это ширина для СТАРОГО
   формата обратной связи, который центрируется по экрану. В анкете поле должно быть
   по ширине своей колонки, иначе оно вылезает за неё и внутри окна появляется
   горизонтальный скролл. Блок идёт последним, чтобы перебить правило из медиазапроса
   выше; старый формат не затронут. */
@media screen and (max-width: 480px){
.survey-wishes-input{
    width: 100%;
    margin-left: 0;
    margin-right: 0;
}
}
</style>