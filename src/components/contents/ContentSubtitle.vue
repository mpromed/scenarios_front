<template>
  <div v-html="props.componentData.subtitle" class="content-subtitle"></div>
</template>

<script setup>
const props = defineProps(['componentData', 'testStyle'])
</script>

<style>
.content-subtitle{
  width: 100%;

  font-family: Montserrat;
  font-size: 22px;
  font-weight: 700;
  line-height: 39px;
  letter-spacing: 0em;
  text-align: center;
  margin-top: 10px;
  margin-bottom: 10px;
  
  color: v-bind("testStyle.subtitleColor");
}
</style>