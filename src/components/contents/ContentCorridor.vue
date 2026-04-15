<template>
  <div class="content-corridor">
    <div class="corridor-image-wrap" v-if="imageUrl">
      <img :src="imageUrl" class="corridor-image" alt="corridor" />

      <button
        v-for="(door, index) in doors"
        :key="index"
        class="door-hitbox"
        :style="getDoorStyle(door, index)"
        :disabled="door.blurLabel === true"
        @click="onDoorClick(door, index)"
        @mouseenter="hoveredDoorIndex = index"
        @mouseleave="hoveredDoorIndex = null"
        :title="door.buttonName || ''"
      >
        <span
          v-if="showLabels"
          class="door-label"
          :class="{ blurred: door.blurLabel }"
          :style="getLabelStyle(door)"
        >
          {{ door.buttonName }}
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps(['componentData'])
const emit = defineEmits(['action'])

const imageUrl = computed(() => {
  const image = props.componentData?.image
  if (typeof image === 'string') {
    return image
  }
  return image?.imageURL || ''
})

const doors = computed(() => {
  if (!Array.isArray(props.componentData?.doors)) {
    return []
  }
  return props.componentData.doors.filter((door) => door && typeof door === 'object')
})

const showLabels = computed(() => props.componentData?.showLabels !== false)
const hoverEnabled = computed(() => props.componentData?.enableDoorHover !== false)
const hoverColor = computed(() => props.componentData?.hoverColor || 'rgba(64, 158, 255, 0.28)')
const hoveredDoorIndex = ref(null)

const normalizePoints = (door) => {
  const fallback = [
    { x: 10, y: 10 },
    { x: 20, y: 10 },
    { x: 20, y: 30 },
    { x: 10, y: 30 }
  ]
  if (!door?.points || door.points.length < 4) return fallback
  return door.points.map((p) => ({
    x: Number.isFinite(+p.x) ? +p.x : 0,
    y: Number.isFinite(+p.y) ? +p.y : 0
  }))
}

const normalizeLabelEdge = (door, points) => {
  const centerX = points.reduce((s, p) => s + p.x, 0) / points.length
  const centerY = points.reduce((s, p) => s + p.y, 0) / points.length
  const x = Number.isFinite(+door?.labelEdge?.x) ? +door.labelEdge.x : centerX + 8
  const y = Number.isFinite(+door?.labelEdge?.y) ? +door.labelEdge.y : centerY
  return { x, y, centerX, centerY }
}

const normalizeLabelPoints = (door, points) => {
  if (door?.labelPoints?.length >= 4) {
    return door.labelPoints.map((point) => ({
      x: Number.isFinite(+point.x) ? +point.x : 0,
      y: Number.isFinite(+point.y) ? +point.y : 0
    }))
  }
  const { x, y, centerX, centerY } = normalizeLabelEdge(door, points)
  const halfWidth = Math.max(6, Math.abs(x - centerX))
  const halfHeight = 2.6
  return [
    { x: centerX - halfWidth, y: centerY - halfHeight },
    { x: centerX + halfWidth, y: centerY - halfHeight },
    { x: centerX + halfWidth, y: centerY + halfHeight },
    { x: centerX - halfWidth, y: centerY + halfHeight }
  ]
}

const toPolygon = (points) => points.map((p) => `${p.x}% ${p.y}%`).join(', ')

const getDoorStyle = (door, index) => {
  const points = normalizePoints(door)
  const labelPoints = normalizeLabelPoints(door, points)
  const useLabelOnly = door?.hideDoorBlock === true
  return {
    clipPath: `polygon(${toPolygon(useLabelOnly ? labelPoints : points)})`,
    background: useLabelOnly
      ? 'transparent'
      : (hoverEnabled.value && hoveredDoorIndex.value === index ? hoverColor.value : 'transparent')
  }
}

const getLabelStyle = (door) => {
  const points = normalizePoints(door)
  const labelPoints = normalizeLabelPoints(door, points)
  const centerX = labelPoints.reduce((sum, point) => sum + point.x, 0) / labelPoints.length
  const centerY = labelPoints.reduce((sum, point) => sum + point.y, 0) / labelPoints.length
  const width = Math.sqrt(
    Math.pow(labelPoints[1].x - labelPoints[0].x, 2) +
    Math.pow(labelPoints[1].y - labelPoints[0].y, 2)
  )
  const height = Math.sqrt(
    Math.pow(labelPoints[3].x - labelPoints[0].x, 2) +
    Math.pow(labelPoints[3].y - labelPoints[0].y, 2)
  )
  const angle = Math.atan2(labelPoints[1].y - labelPoints[0].y, labelPoints[1].x - labelPoints[0].x) * 180 / Math.PI
  return {
    left: `${centerX}%`,
    top: `${centerY}%`,
    width: `${Math.max(10, width)}%`,
    minHeight: `${Math.max(3.2, height)}%`,
    transform: `translate(-50%, -50%) rotate(${angle}deg)`
  }
}

const onDoorClick = (door, index) => {
  if (door?.blurLabel) {
    return
  }
  if (props.componentData.markCompletedDoors) {
    const selectedDoor = doors.value[index]
    if (selectedDoor) {
      selectedDoor.isComplete = true
    }
  }
  emit('action', door.action)
}
</script>

<style scoped>
.content-corridor {
  width: 100%;
  display: flex;
  justify-content: center;
}

.corridor-image-wrap {
  position: relative;
  width: 100%;
}

.corridor-image {
  width: 100%;
  height: auto;
  display: block;
}

.door-hitbox {
  position: absolute;
  inset: 0;
  border: 0;
  background: transparent;
  transition: background-color 0.18s ease;
  cursor: pointer;
  padding: 0;
}

.door-hitbox:disabled {
  cursor: default;
  pointer-events: none;
}

.door-label {
  position: absolute;
  background: #e4c690;
  border: 2px solid #9e7d49;
  border-radius: 3px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
  color: #2f2415;
  padding: 8px 10px;
  min-height: 34px;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.25;
  text-align: center;
  white-space: normal;
  overflow-wrap: break-word;
  pointer-events: none;
  z-index: 3;
}

.door-label.blurred {
  filter: blur(1.8px);
}

@media screen and (max-width: 480px) {
  .door-label {
    font-size: 12px;
    padding: 6px 8px;
    min-height: 28px;
  }
}
</style>
