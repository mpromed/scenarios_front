<template lang="pug">
.image-container(@click='handleImageClick($event)', ref='imageContainer', @load="updateImageSize")
    img(:src='props.componentData.imagesData.imagesList[0].imageURL', ref='imageElement', @load="updateImageSize" class='content-image')
    .marker(v-for='(marker, index) in props.componentData.answersList', :key='index', :style='getMarkerStyle(marker.style)', @mousedown.prevent='initDrag($event, index)')
    .hitbox(v-for='(marker, index) in props.componentData.answersList', :key='index', :style='getHitboxStyle(marker.style)')
   
</template>

<script setup>
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold, Edit, CaretTop, CaretBottom, Select } from '@element-plus/icons-vue'
import { onMounted, ref, reactive, nextTick } from 'vue'

const props = defineProps(['componentData'])
console.log(props.componentData)
const selectedMarkerIndex = ref(null);
const imageContainer = ref(null);
const imageElement = ref(null)
const minSize = 2;
const maxSize = 50;
const imageSize = ref({ width: 0, height: 0 })
const minHitboxSize = 2; // минимальный размер области срабатывания
const maxHitboxSize = 50; // максимальный размер области срабатывания
props.componentData.answersButtonType = "buttonsOnImage"

const toPercent = (value, total) => (value / total) * 100
const toPixels = (value, total) =>  (value / 100) * total

const getMarkerStyle = (marker) => ({
    position: 'absolute',
    top: `${marker.y}%`, // использование процентов
    left: `${marker.x}%`, // использование процентов
    transform: 'translate(-50%, -50%)',
    width: `${toPixels(marker.size, imageSize.value.width)}px`, // размер в процентах
    height: `${toPixels(marker.size, imageSize.value.width)}px`, // размер в процентах
    background: `${marker.color}`
});

const getHitboxStyle = (marker) => ({
    position: 'absolute',
    top: `${marker.y}%`, // использование процентов
    left: `${marker.x}%`, // использование процентов
    transform: 'translate(-50%, -50%)',
    width: `${toPixels(marker.hitboxSize, imageSize.value.width)}px`, // размер хитбокса в процентах
    height: `${toPixels(marker.hitboxSize, imageSize.value.width)}px`, // размер хитбокса в процентах
    backgroundColor: `${marker.color}55`, // Делаем хитбокс полупрозрачным
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    boxSizing: 'border-box',
    cursor: 'pointer'
});


const removeSelectedMarker = () => {
    if (selectedMarkerIndex.value !== null) {
    props.componentData.answersList.splice(selectedMarkerIndex.value, 1);

    selectedMarkerIndex.value = props.componentData.answersList.length-1
    }
};

const handleImageClick = (event) => {
    if (event.target.classList.contains('content-image')) {
        const rect = imageElement.value.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width * 100;  // Координаты в процентах
        const y = (event.clientY - rect.top) / rect.height * 100;  // Координаты в процентах
        props.componentData.answersList.push(
            {
                index: props.componentData.answersList.length + 1,
                isRight: false,
                notRequired: false,
                answerText: '',
                style: {
                    x: x,
                    y: y,
                    size: toPercent(minSize, rect.width), // Размер маркера также в процентах
                    hitboxSize: toPercent(minHitboxSize, rect.width)  // Размер хитбокса в процентах
                }
            });
            selectedMarkerIndex.value = props.componentData.answersList.length - 1
            console.log(props.componentData.answersList)
    }
};

const initDrag = (event, index) => {
    event.preventDefault();
    selectedMarkerIndex.value = index;
    const doDrag = (e) => {
        const rect = imageElement.value.getBoundingClientRect();
        let x = (e.clientX - rect.left) / rect.width * 100;
        let y = (e.clientY - rect.top) / rect.height * 100;
        // Ограничения, чтобы маркер не выходил за пределы изображения
        x = Math.max(0, Math.min(x, 100));
        y = Math.max(0, Math.min(y, 100));
        props.componentData.answersList[selectedMarkerIndex.value].style.x = x;
        props.componentData.answersList[selectedMarkerIndex.value].style.y = y;
    };
    
    const stopDrag = () => {
    document.removeEventListener('mousemove', doDrag);
    document.removeEventListener('mouseup', stopDrag);
    };

    document.addEventListener('mousemove', doDrag);
    document.addEventListener('mouseup', stopDrag);
};

const updateImageSize = () => {
  nextTick(() => {
    // Проверяем, существует ли элемент изображения и загружено ли изображение
    if (imageElement.value && imageElement.value.complete) {
      // Теперь, когда мы уверены, что изображение загружено, можем получить его размеры
      const {width, height} = imageElement.value.getBoundingClientRect();
      imageSize.value.width = width;
      imageSize.value.height = height;
      console.log(imageSize.value.width); // Теперь должно показывать корректные разеры
      console.log(imageSize.value.height);
    } else {
      console.log('Изображение еще не загружено или элемент не найден');
    }
  });
};

onMounted(async () => {
  await nextTick();
  updateImageSize(); // Обновляем размер изображения сразу после монтажа
});

const addCollectionToListHandler = (collectionData) => {
    emit('addCollectionToList', collectionData)
}

const deleteCollectionHandler = (collectionId) => {
    emit('deleteCollection', collectionId)
}

const handleRowClick = (row) => {
    let index = row.index -1
    selectedMarkerIndex.value = index;
}

</script>

<style>
.checkboxes{
    display: flex;
    align-items: center;
    width: 20vw;
    /* justify-content: space-between; */
}
.checkbox-text{
    font-family: 'Inter', sans-serif;
    font-size: 14px;
    min-width: 110px;
    margin-right: 20px;
}
.slider-text{
    font-family: 'Inter', sans-serif;
    font-size: 14px;
    min-width: 30vw;
}
.question_text_col{
    margin-bottom: 4vh;
}
.answer_editor{
    display: flex;
    /* margin-left: 2.8vw; */
}
.action_edit{
    width: 46vw;
    /* max-width: 30vw !important; */
}
.image-container {
    position: relative;
    display: inline-block; /* Или другой подходящий для вашего макета */
}
.marker-info{
    max-width: 30vw;
}
.markers-table {
    display: flex;
    align-self: start;
    max-width: 20vw;
    margin-right: 1vw;
}

.content-image {
    width: 100%; /* Адаптируйте под свои нужды */
    height: auto; /* Адаптируйте под свои нужды */
}

.marker {
    position: absolute;
    /* position: relative; */
    /* position: fixed; */
    z-index: 2;
    width: 20px; /* Адаптируйте размер под свои нужды */
    height: 20px; /* Адаптируйте размер под свои нужды */
    border-radius: 50%;
    transform: translate(-50%, -50%);
    background-color: red;
    cursor: pointer;
}
.marker-index {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 24px; /* или другой размер шрифта, который вам нравится */
    color: white; /* или другой цвет, который подходит к цвету вашего маркера */
    user-select: none; /* предотвращает выделение номера маркера при перетаскивании */
}
.hitbox{
    background-color: #ffffff71;
}

</style>