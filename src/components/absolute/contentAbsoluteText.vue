<template lang="pug">
div(class="absolute-text-wrapper" :style="styleTextWrapper()")
  div(v-html="componentData.text")
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps(['componentData'])

const styleTextWrapper = () => {
  return ({
    top: props.componentData.absolutePositionTop+"px",
    left: props.componentData.absolutePositionLeft+"px",
    width: props.componentData.width+"px"
  })
}

</script>

<style>
  .absolute-text-wrapper{
    position: absolute;
    display: flex;
    background-color: #FFFFFFA8;
    padding: 30px;
    box-sizing: border-box;
    border-radius: 16px;
  }
</style>