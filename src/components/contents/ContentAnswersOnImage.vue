<template>
  <div class="answesOnImage-wrapper">
    <div class="image-container" ref='imageContainer' v-if="componentData.isAnswersOnImage">
        <!-- img(:src='props.componentData.imagesData.imagesList[0].imageURL', ref='imageElement', @load="updateImageSize" class='content-image') -->
        <img :src='props.componentData.imagesData.imagesList[0].imageURL' class='content-image' ref='imageElement' @load="updateImageSize">
        <div class="marker" 
        v-for='(marker, index) in props.componentData.answersList' 
            :key='index' 
            :style='getMarkerStyle(marker.style, marker.isChecked)'
            @click="switchAnswer(index)"
        />
        <div class="hitbox" 
            v-for='(marker, index) in props.componentData.answersList' 
            :key='index' 
            :style='getHitboxStyle(marker.style)'
            @click="switchAnswer(index)"
        />
    </div>
  </div>

</template>
<script setup>
import { defineEmits, ref, nextTick, onMounted } from 'vue'
const emit = defineEmits(['switchAnswer'])

const props = defineProps(['componentData', 'testStyle'])

const switchAnswer = (index) => {
    emit('switchAnswer', index)
}

const toPixels = (value, total) =>  (value / 105) * total
const imageSize = ref({ width: 0, height: 0 })
const imageContainer = ref(null);
const imageElement = ref(null)

const getMarkerStyle = (marker, isChecked) => ({
  position: 'absolute',
  top: `${marker.y}%`, // использование процентов
  left: `${marker.x}%`, // использование процентов
  transform: 'translate(-50%, -50%)',
  width: `${toPixels(marker.size, imageSize.value.width)}px`, // размер в процентах
  height: `${toPixels(marker.size, imageSize.value.width)}px`, // размер в процентах
  background: isChecked ? `green` : marker.color,

  hover: {
    width: `${toPixels(marker.size, imageSize.value.width)*1.05}px`, // increase width by 5%
    height: `${toPixels(marker.size, imageSize.value.width)*1.05}px`, // increase height by 5%
  },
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

const updateImageSize = () => {
  nextTick(() => {
    // Проверяем, существует ли элемент изображения и загружено ли изображение
    if (imageElement.value && imageElement.value.complete) {
      // Теперь, когда мы уверены, что изображение загружено, можем получить его размеры
      const {width, height} = imageElement.value.getBoundingClientRect();
      imageSize.value.width = width;
      imageSize.value.height = height;
    } else {
      // Изображение еще не загружено или элемент не найден
    }
  });
};

onMounted(() => {
    updateImageSize()
})

</script>
<style scoped>
.image-container {
    position: relative;
    display: inline-block; 
}

.content-image {
    width: 100%; 
    max-height: 80vh !important;
}

.marker {
    position: absolute;
    z-index: 2;
    width: 20px; 
    height: 20px; 
    border-radius: 50%;
    transform: translate(-50%, -50%);
    background-color: red;
    cursor: pointer;
}
@media (min-width: 480px) {
  .marker:hover {
    transform: translate(-50%, -50%) scale(1.08) !important;
  }
}

/* @media screen and (max-width: 480px){
  .answesOnImage-wrapper{
    display: flex;
    flex-grow: 5;
  }
} */
</style>