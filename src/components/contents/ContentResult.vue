<template>
    <div class="result" :style="{ color: props.componentData.textColor, fontSize: props.componentData.FontSize + 'px', fontFamily: props.componentData.FontFamily, fontWeight: props.componentData.FontBold ? 'bold' : 'normal' }"> {{ result }}%</div>
</template>

<script setup>
import {useGlobalStore} from '@/stores/globalStore.js'

const props = defineProps(['componentData'])

const globalStore = useGlobalStore()
const result = ((globalStore.rightAnswers / (globalStore.rightAnswers + globalStore.wrongAnswers))*100).toFixed(0)

</script>

<style>
.result{
    margin-left: auto;
    margin-right: auto;
}
</style>