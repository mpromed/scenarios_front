<template lang="pug">
div -----{{componentData}}
div(class="absolute-image-wrapper" :style="styleImageWrapper()")
  //- div(v-html="componentData.text")
  //- img(:src="componentData.imageURL")
</template>

<script setup>
const props = defineProps(['componentData'])

const styleImageWrapper = () => {
  return ({
    top: props.componentData.absolutePositionTop+"px",
    left: props.componentData.absolutePositionLeft+"px",
    width: props.componentData.width+"px"
  })
}

</script>

<style>

</style>