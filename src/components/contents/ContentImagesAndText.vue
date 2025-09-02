<template>
  <div class="content-image-and-text">
    <div class="content-imageandtext-left">
      <ContentImages :componentData="componentData"/>
    </div>
    <div class="content-imageandtext-right">
      <ContentText :componentData="componentData" :testStyle="testStyle"/>
    </div>
  </div>
</template>

<script setup>
import ContentImages from '@/components/contents/ContentImages.vue'
import ContentText from '@/components/contents/ContentText.vue'

const props = defineProps(['componentData', 'testStyle'])

</script>

<style scope>
.content-image-and-text{
  display: flex;
  width: 100%;
}
.content-imageandtext-left {
  width: 50%;
}
.content-imageandtext-right {
  width: 50%;
  padding-left: 20px;
  padding-right: 20px;
  box-sizing: border-box;
}

@media screen and (max-width: 480px){
  .content-image-and-text{
    flex-direction: column;
  }
  .content-imageandtext-left {
    width: 100%;
  }
  .content-imageandtext-right {
    width: 100%;
    padding-left: 10px;
    padding-right: 10px;
  }
}

</style>
