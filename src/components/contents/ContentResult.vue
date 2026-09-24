<template>
  <div class="result" :style="resultStyle">{{ result }}</div>
</template>

<script setup>
import { useGlobalStore } from '@/stores/globalStore.js'
import { roundCprinScore } from '@/Services/cprinScore.js'
import { computed } from 'vue'

const props = defineProps(['componentData', 'testStyle'])

const globalStore = useGlobalStore()

const isPointsMode = computed(() => {
  const d = props.componentData && typeof props.componentData === 'object' ? props.componentData : {}
  return d.resultMode === 'points'
})

const result = computed(() => {
  if (isPointsMode.value) {
    const d = props.componentData
    const score = roundCprinScore(globalStore.cprinScore)
    const max = Number(d.pointsMax) || 0
    globalStore.cprinScoreMax = max
    return `${score} баллов из возможных ${max} баллов`
  }
  const right = Number(globalStore.rightAnswers) || 0
  const wrong = Number(globalStore.wrongAnswers) || 0
  const total = right + wrong
  if (!total) return '0%'
  const percent = (right / total) * 100
  if (!Number.isFinite(percent)) return '0%'
  // До десятых — то же округление, что в «Моих результатах» и «Истории» платформы.
  return `${percent.toFixed(1)}%`
})

const resultStyle = computed(() => {
  const d = props.componentData && typeof props.componentData === 'object' ? props.componentData : {}
  const fontSize = Number(d.FontSize) > 0 ? Number(d.FontSize) : 28
  const fontFamily = String(d.FontFamily || 'Montserrat').trim() || 'Montserrat'
  const color = String(d.textColor || props.testStyle?.textColor || '').trim()
  return {
    color: color || undefined,
    fontSize: `${fontSize}px`,
    fontFamily,
    fontWeight: d.FontBold === false ? '400' : '700',
  }
})
</script>

<style>
.result {
  margin: 12px auto;
  width: 100%;
  text-align: center;
  font-family: Montserrat, sans-serif;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0;
}
</style>
