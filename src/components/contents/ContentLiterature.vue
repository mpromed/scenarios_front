<template>
    <div v-if="props.componentData.literatureParameters.showLiteratureReferences">
      <div v-for="reference in props.componentData.literatureParameters.literatureReferences" :key="reference.id" class="content-text">
        <a :href="reference.url" target="_blank" rel="noopener noreferrer">{{ reference.text }}</a>
      </div>
    </div>
</template>

<script setup>
const props = defineProps(['componentData', 'testStyle']);
</script>

<style>
.content-text {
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

.content-text a {
text-decoration: none;
color: inherit;
}

.content-text a:hover {
text-decoration: underline;
}

@media screen and (max-width: 480px) {
.content-text {
    font-size: 14px;
}
}
</style>
  