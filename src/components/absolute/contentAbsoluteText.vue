<template lang="pug">
div ---text---{{componentData}}
div(class="absolute-text-wrapper" :style="styleTextWrapper()")
  div(v-html="componentData.text")
</template>

<script setup>
const props = defineProps(['componentData'])

const styleTextWrapper = () => {
  return ({
    top: props.componentData.absolutePositionTop + props.componentData.topUnitType,
    left: props.componentData.absolutePositionLeft + props.componentData.leftUnitType,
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