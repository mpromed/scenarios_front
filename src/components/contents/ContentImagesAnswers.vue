<template>
<div class="multi-wrapper">
  <div class="left-side">
    <ContentImages
    :componentData=componentData.imagesData
    />
  </div>
  <div class="right-side">
    <ContentText
    :componentData=componentData.textData
    />
    <ContentAnswers
    :componentData=componentData.answersData
    />
  </div>
</div>
</template>

<script setup>
  import ContentImages from '@/components/contents/ContentImages.vue'
  import ContentText from '@/components/contents/ContentText.vue'
  import ContentAnswers from '@/components/contents/ContentAnswers.vue'
  
  
  const props = defineProps(['componentData'])

  const getImage = (imageURL) => {
  // return new URL(`/src/assets/images/${imageURL}`, import.meta.url).href
  // return new URL(`${imageURL}`, import.meta.url).href
  return new URL(`/src/assets/images/${imageURL}`, import.meta.url).href
  }

</script>

<style scoped>
.multi-wrapper{
  display: flex;
  width: 100%;
}
.right-side{
  display: flex;
  flex-direction: column;
  padding: 10px;
  box-sizing: border-box;
  width: 60%;
}
.left-side{
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  box-sizing: border-box;
  width: 40%;
}
</style>