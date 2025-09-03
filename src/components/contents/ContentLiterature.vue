<template>
    <div v-if="props.literatureParams.showLiteratureReferences">
      <h3 class="content-title">Литература:</h3>
      <ol class="content-list">
        <li v-for="reference in props.literatureParams.literatureReferences" :key="reference.id" class="content-text">
          <a :href="reference.url" target="_blank" rel="noopener noreferrer">{{ reference.text }}</a>
        </li>
      </ol>
    </div>
  </template>
  
  <script setup>
  const props = defineProps(['componentData', 'literatureParams', 'testStyle']);
  </script>
  
  <style>
  .content-title {
    font-family: 'Montserrat', sans-serif;
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 8px;
  }
  
  .content-list {
    padding-left: 20px;
  }
  
  .content-text {
    font-family: 'Montserrat', sans-serif;
    font-size: 18px;
    font-weight: 400;
    line-height: 22px;
    letter-spacing: 0em;
    text-align: left;
    padding-top: 5px;
    padding-bottom: 5px;
    word-wrap: break-word;
  }
  
  .content-text a {
    text-decoration: none;
    color: inherit;
  }
  
  .content-text a:hover {
    text-decoration: underline;
    cursor: pointer;
  }
  
  @media screen and (max-width: 480px) {
    .content-text {
      font-size: 14px;
    }
  }
  </style>
  
  