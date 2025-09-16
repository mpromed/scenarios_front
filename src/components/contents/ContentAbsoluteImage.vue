<template>
  <div class="absolute-image-wrapper">
    <img :src="componentData.image.imageURL" >
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps(['componentData'])

const absoluteTop = computed(() => props.componentData.absolutePositionTop+'px')
const absoluteLeft = computed(() => props.componentData.absolutePositionLeft+'px')

</script>


<style>
  .absolute-image-wrapper{
    position: absolute;
    top: v-bind('absoluteTop');
    left: v-bind('absoluteLeft');
  }
</style>