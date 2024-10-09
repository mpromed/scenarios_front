<template>
<div class="video-wrapper">
    <iframe :src="componentData.url" 
        class="video_display" 
        webkitAllowFullScreen
        mozallowfullscreen
        allowFullScreen />
</div>
</template>

<script setup>
import { ref, watch, computed} from 'vue'
import {useGlobalStore} from '@/stores/globalStore.js'
const props = defineProps(['componentData'])
console.log(props.componentData)
const videoWidthPercent = ref()
const videoWidthPercentMobile = ref()
videoWidthPercent.value = props.componentData.videoWidthPercent + "%"
videoWidthPercentMobile.value = props.componentData.videoWidthPercentMobile + "%"

</script>
<style scoped>
.video_display{
  width: v-bind('videoWidthPercent');
  height: v-bind('videoWidthPercent');
  padding: 0 !important;
  margin: 0 !important;
}
.video-wrapper{
    margin-left: auto;
    margin-right: auto;
    padding: 1vh !important;
    width: 62.5vw;
    height: 62.5vh;
}

@media screen and (max-width: 480px){
.video_display{
    width: v-bind('videoWidthPercentMobile');
    height: v-bind('videoWidthPercentMobile');
  }
.video-wrapper{  
    margin-top: auto;
    margin-bottom: auto;
    width: 90vw !important;
    height: 50.6vw;
  }
}
</style>