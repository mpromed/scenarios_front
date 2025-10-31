<template lang="pug">
div -----{{componentData}}
div(class="absolute-image-wrapper" :style="styleImageWrapper()")
  //- div(v-html="componentData.text")
  img(:src="componentData.image.imageURL")
</template>

<script setup>
const props = defineProps(['componentData'])

const styleImageWrapper = () => {
  return ({
    top: props.componentData.absolutePositionTop + props.componentData.topUnitType,
    left: props.componentData.absolutePositionLeft + props.componentData.leftUnitType
  })
}

</script>

<style>
  .absolute-image-wrapper{
    position: absolute;
    display: flex;
  }
</style>