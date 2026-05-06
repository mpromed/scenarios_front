<template>
    <div class="result" :style="{ color: props.componentData.textColor, fontSize: props.componentData.FontSize + 'px', fontFamily: props.componentData.FontFamily, fontWeight: props.componentData.FontBold ? 'bold' : 'normal' }"> {{ result }}%</div>
</template>

<script setup>
import {useGlobalStore} from '@/stores/globalStore.js'
import { computed } from 'vue'

const props = defineProps(['componentData'])

const globalStore = useGlobalStore()
const result = computed(() => {
  const right = Number(globalStore.rightAnswers) || 0
  const wrong = Number(globalStore.wrongAnswers) || 0
  const total = right + wrong
  if (!total) return '0'
  const percent = (right / total) * 100
  if (!Number.isFinite(percent)) return '0'
  return percent.toFixed(0)
})

</script>

<style>
.result{
    margin-left: auto;
    margin-right: auto;
}
</style>