<template lang="pug">
div ------------{{absoluteContent}}
div(class="absolute-wrapper" :style="{background: 'url(https://dev2.med-game.ru/files/test-445/фон2_дом_КШ-min.jpg)'}")
  div(v-for="content, index in absoluteContent" :key="index")
    component(:is="componentId(content.componentName)" :componentData="content.componentData")

</template>

<script setup>
  import { ref, defineAsyncComponent } from 'vue'

  const props = defineProps(['absoluteContent'])

  const componentId = (componentName) => {
    return defineAsyncComponent(() => 
      import(`./${componentName}.vue`)
    )
  }

</script>

<style>
.absolute-wrapper{
  width: 100%;
  height: 100vh;
  /* background: url("https://dev2.med-game.ru/files/test-445/фон2_дом_КШ-min.jpg") */
}
</style>