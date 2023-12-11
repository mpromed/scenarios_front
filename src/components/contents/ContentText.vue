<template>
  <div v-html="props.componentData.text" class="content-text"></div>
</template>

<script setup>
const props = defineProps(['componentData', 'testStyle'])
</script>

<style>
.content-text{
  font-family: Montserrat;
  font-size: 18px;
  font-weight: 400;
  line-height: 22px;
  letter-spacing: 0em;
  text-align: left;

  padding-top: 5px;
  padding-bottom: 5px;
  width: 100%;

  word-wrap: break-word;

  color: v-bind("testStyle.textColor");
}

@media screen and (max-width: 480px){
  .content-text{
    font-size: 14px;
  }
}
</style>