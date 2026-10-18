<template>
  <div class="content-corridor">
    <div class="corridor-image-wrap" v-if="imageUrl" ref="corridorImageWrap">
      <img
        :src="imageUrl"
        class="corridor-image"
        alt="corridor"
        @load="updateImageWrapWidth"
      />

      <!-- Подпись вне кнопки: иначе clip-path двери обрезает текст, если labelPoints выше полигона двери -->
      <div
        v-for="(door, index) in doors"
        :key="`door-stack-${index}`"
        class="door-hitstack"
      >
        <!-- На мобилке: расширенная невидимая зона клика под визуальным полигоном (hover/blink остаются на узкой двери) -->
        <button
          v-if="isMobileViewport && shouldUsePolygonHitbox(door)"
          type="button"
          class="door-hitbox-touch"
          :style="getDoorTouchHitStyle(door)"
          :disabled="isDoorBlurred(door)"
          aria-hidden="true"
          tabindex="-1"
          @click.stop="onDoorClick(door, index)"
        />
        <button
          v-if="isImageAlphaDoor(door) && getDoorVisualAssetForMode(door).imageURL"
          type="button"
          class="door-alpha-object"
          :style="getDoorAlphaObjectStyle(door, index)"
          :disabled="isDoorBlurred(door)"
          @click.stop="onAlphaDoorClick($event, door, index)"
          @mouseenter="onDoorHoverEnter(index)"
          @mouseleave="onDoorHoverLeave()"
          :title="door.buttonName || ''"
        />
        <button
          v-if="shouldUsePolygonHitbox(door)"
          type="button"
          class="door-hitbox"
          :style="getDoorStyle(door, index)"
          :disabled="isDoorBlurred(door)"
          @click.stop="onDoorClick(door, index)"
          @mouseenter="onDoorHoverEnter(index)"
          @mouseleave="onDoorHoverLeave()"
          :title="door.buttonName || ''"
        />
      </div>
      <template v-if="showLabels">
        <button
          v-for="(door, index) in doors"
          :key="`label-${index}`"
          class="door-label"
          :class="{ blurred: isDoorBlurred(door) }"
          :style="getLabelStyle(door)"
          :disabled="isDoorBlurred(door)"
          @click.stop="onDoorClick(door, index)"
          @mouseenter="onDoorHoverEnter(index)"
          @mouseleave="onDoorHoverLeave()"
        >
          {{ door.buttonName }}
        </button>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  getDoorVisualAsset,
  getDoorVisualRect,
  rectToStyle,
  isImageAlphaDoor,
  pointInPolygon,
} from '@/Services/corridorGeometry'

const props = defineProps(['componentData'])
const emit = defineEmits(['action'])

const hoveredDoorIndex = ref(null)
const highlightedDoorIndex = ref(null)
const blinkTimeoutIds = ref([])
const isTransitionLocked = ref(false)
const corridorImageWrap = ref(null)
const imageWrapWidthPx = ref(0)
const imageWrapHeightPx = ref(0)

const shouldLog = true
const log = (...args) => {
  if (!shouldLog) return
  // eslint-disable-next-line no-console
  console.log('[ContentCorridor-front]', ...args)
}

const imageUrl = computed(() => {
  const desktopImage = props.componentData?.image
  const mobileImage = props.componentData?.mobileImage
  const shouldUseMobile = props.componentData?.useMobileImage === true && isMobileViewport.value
  const image = shouldUseMobile ? mobileImage : desktopImage
  if (typeof image === 'string') return image
  return image?.imageURL || ''
})

const isMobileViewport = ref(false)
const mobileMediaQuery = '(max-width: 768px)'
const updateMobileViewportState = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    isMobileViewport.value = false
    return
  }
  isMobileViewport.value = window.matchMedia(mobileMediaQuery).matches
}

const doors = computed(() => {
  if (!Array.isArray(props.componentData?.doors)) return []
  return props.componentData.doors.filter((door) => (
    door &&
    typeof door === 'object' &&
    !(isMobileViewport.value && door.hideOnMobile === true)
  ))
})

const showLabels = computed(() => props.componentData?.showLabels !== false)
const hoverEnabled = computed(() => props.componentData?.enableDoorHover !== false)
const hoverColor = computed(() => props.componentData?.hoverColor || 'rgba(64, 158, 255, 0.28)')
const blinkColor = computed(() => props.componentData?.blinkColor || 'rgba(255, 212, 0, 0.28)')
const labelsFontFamily = computed(() => props.componentData?.labelsFontFamily || 'Montserrat, sans-serif')

const DEFAULT_CORRIDOR_LABEL_FRAME_FILL = '#e4c690'
const CORRIDOR_LABEL_FRAME_BORDER_GRADIENT = 'linear-gradient(90deg,#4f2f15 0%,#5a3618 14%,#533216 28%,#644022 46%,#6e4827 58%,#5a3618 72%,#674224 86%,#523216 100%) border-box'

const sanitizeCorridorFrameFill = (raw) => {
  if (typeof raw !== 'string') return ''
  const t = raw.trim().slice(0, 120)
  if (!t || /[<;{}]/.test(t)) return ''
  return t
}

const corridorLabelFrameBackgroundCss = (fillRaw, borderRaw) => {
  const fill = sanitizeCorridorFrameFill(fillRaw) || DEFAULT_CORRIDOR_LABEL_FRAME_FILL
  const borderColor = sanitizeCorridorFrameFill(borderRaw)
  const borderLayer = borderColor
    ? `linear-gradient(${borderColor}, ${borderColor}) border-box`
    : CORRIDOR_LABEL_FRAME_BORDER_GRADIENT
  return `linear-gradient(${fill}, ${fill}) padding-box, ${borderLayer}`
}

const resolveLabelFrameBorderColorForDoor = (door) => {
  const useMobile = isMobileViewport.value && props.componentData?.useMobileImage === true
  const doorBorderMob = sanitizeCorridorFrameFill(door?.labelFrameBorderMobile ?? door?.labelFrameBorderColorMobile)
  const doorBorderDesk = sanitizeCorridorFrameFill(door?.labelFrameBorderDesktop ?? door?.labelFrameBorderColorDesktop)
  const doorSpecific = useMobile ? (doorBorderMob || doorBorderDesk) : doorBorderDesk
  if (doorSpecific) return doorSpecific
  return useMobile
    ? (sanitizeCorridorFrameFill(props.componentData?.labelsFrameBorderMobile)
      || sanitizeCorridorFrameFill(props.componentData?.labelsFrameBorderDesktop))
    : sanitizeCorridorFrameFill(props.componentData?.labelsFrameBorderDesktop)
}

const getGlobalLabelFontPx = () => {
  const sizeKey = isMobileViewport.value ? 'labelsFontSizeMobile' : 'labelsFontSizeDesktop'
  const raw = props.componentData?.[sizeKey]
  const value = Number(raw)
  if (Number.isFinite(value) && value >= 8) {
    return Math.max(8, Math.min(48, Math.round(value)))
  }
  const legacy = Number(props.componentData?.labelsFontSize)
  if (Number.isFinite(legacy) && legacy >= 8) {
    return Math.max(8, Math.min(48, Math.round(legacy)))
  }
  return 12
}

const resolveDoorLabelFontPx = (door) => {
  const overrideKey = isMobileViewport.value ? 'labelFontSizeMobilePx' : 'labelFontSizeDesktopPx'
  const globalPx = getGlobalLabelFontPx()
  const o = door?.[overrideKey]
  if (o === null || o === undefined || o === '') return globalPx
  const n = Number(o)
  if (!Number.isFinite(n) || n < 8) return globalPx
  return Math.max(8, Math.min(48, Math.round(n)))
}

const getLabelMinWidthAnchors = (door) => {
  if (Array.isArray(door?.labelMinWidthAnchors) && door.labelMinWidthAnchors.length >= 2) {
    return door.labelMinWidthAnchors
  }
  if (Array.isArray(door?.labelMinWidthAnchorsDesktop) && door.labelMinWidthAnchorsDesktop.length >= 2) {
    return door.labelMinWidthAnchorsDesktop
  }
  if (Array.isArray(door?.labelMinWidthAnchorsMobile) && door.labelMinWidthAnchorsMobile.length >= 2) {
    return door.labelMinWidthAnchorsMobile
  }
  return [0, 1]
}

const resolveDoorLabelMinWidthPx = (door) => {
  if (props.componentData?.labelsMinWidthEnabled === false) return 0
  const globalPx = isMobileViewport.value
    ? Number(props.componentData?.labelsMinWidthMobilePx)
    : Number(props.componentData?.labelsMinWidthDesktopPx)
  const globalNormalized = Number.isFinite(globalPx)
    ? Math.max(0, Math.min(2000, Math.round(globalPx)))
    : 0
  const overrideKey = isMobileViewport.value ? 'labelMinWidthMobilePx' : 'labelMinWidthDesktopPx'
  const overrideValue = door?.[overrideKey]
  if (overrideValue === null || overrideValue === undefined || overrideValue === '') {
    return globalNormalized
  }
  const n = Number(overrideValue)
  if (!Number.isFinite(n) || n < 0) return globalNormalized
  return Math.max(0, Math.min(2000, Math.round(n)))
}

const resolveDoorLabelBorderWidthPx = (door) => {
  const globalKey = isMobileViewport.value ? 'labelsBorderWidthMobilePx' : 'labelsBorderWidthDesktopPx'
  const globalRaw = Number(props.componentData?.[globalKey])
  const globalValue = Number.isFinite(globalRaw) && globalRaw >= 1
    ? Math.max(1, Math.min(24, Math.round(globalRaw)))
    : 6
  const key = isMobileViewport.value ? 'labelBorderWidthMobilePx' : 'labelBorderWidthDesktopPx'
  const raw = door?.[key]
  if (raw === null || raw === undefined || raw === '') return globalValue
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1) return globalValue
  return Math.max(1, Math.min(24, Math.round(n)))
}
/** Задержка перед первым миганием: даёт время отрисовать полигон/клип без «спавна» на глазах. */
const BLINK_START_DELAY_MS = 200

const blinkOnEnter = computed(() => props.componentData?.blinkOnEnter !== false)
const blinkCycles = computed(() => {
  const value = Number(props.componentData?.blinkCycles)
  if (!Number.isFinite(value)) return 7
  return Math.max(1, Math.min(12, Math.round(value)))
})
const blinkStepMs = computed(() => {
  const value = Number(props.componentData?.blinkStepMs)
  if (!Number.isFinite(value)) return 520
  return Math.max(120, Math.min(1200, Math.round(value)))
})
const resolveDoorBlinkExpandPx = (door, axis) => {
  if (props.componentData?.blinkExpandEnabled === false) return 0
  const isMobile = isMobileViewport.value
  const modePrefix = isMobile ? 'Mobile' : 'Desktop'
  const globalKey = axis === 'y'
    ? `blinkExpand${modePrefix}YPx`
    : `blinkExpand${modePrefix}XPx`
  const customKey = isMobile ? 'blinkExpandMobileCustom' : 'blinkExpandDesktopCustom'
  const doorKey = axis === 'y'
    ? `blinkExpand${modePrefix}YPx`
    : `blinkExpand${modePrefix}XPx`
  const fallback = axis === 'y' ? 25 : (isMobile ? 30 : 50)
  const globalRaw = Number(props.componentData?.[globalKey])
  const globalValue = Number.isFinite(globalRaw)
    ? Math.max(0, Math.min(300, Math.round(globalRaw)))
    : fallback
  if (door?.[customKey] !== true) return globalValue
  const doorRaw = Number(door?.[doorKey])
  if (!Number.isFinite(doorRaw) || doorRaw < 0) return globalValue
  return Math.max(0, Math.min(300, Math.round(doorRaw)))
}

/** Расширение полигона только для невидимого touch-hitbox на мобилке (не связано с миганием). */
const resolveMobileDoorTouchHitExpandPx = (axis) => {
  if (!isMobileViewport.value) return 0
  const key = axis === 'y' ? 'mobileDoorTouchExpandYPx' : 'mobileDoorTouchExpandXPx'
  const raw = Number(props.componentData?.[key])
  if (Number.isFinite(raw) && raw >= 0) {
    return Math.max(0, Math.min(120, Math.round(raw)))
  }
  const unified = Number(props.componentData?.mobileDoorTouchPaddingPx)
  if (Number.isFinite(unified) && unified >= 0) {
    return Math.max(0, Math.min(120, Math.round(unified)))
  }
  return axis === 'y' ? 22 : 18
}

const clamp = (value) => Math.max(0, Math.min(100, value))
const hasTransitionAction = (action) => {
  if (!action || typeof action !== 'object') return false
  // На сервере action.name иногда нормализуется не как moveToStep (например, next),
  // но валидный переход все равно определяется целевым internalId > 0.
  return Number.isFinite(+action.internalId) && +action.internalId > 0
}
const isDoorBlurred = (door) => {
  if (hasTransitionAction(door?.action)) return false
  return door?.blurLabel === true
}

const clampAnchorIndex = (value, maxIndex) => {
  if (!Number.isFinite(+value)) return 0
  return Math.max(0, Math.min(maxIndex, Math.round(+value)))
}

const updateImageWrapWidth = () => {
  if (!corridorImageWrap.value) {
    imageWrapWidthPx.value = 0
    imageWrapHeightPx.value = 0
    return
  }
  const rect = corridorImageWrap.value.getBoundingClientRect?.()
  imageWrapWidthPx.value = rect?.width || 0
  imageWrapHeightPx.value = rect?.height || 0
}

const shouldUsePolygonHitbox = (door) => !isImageAlphaDoor(door) || !getDoorVisualAssetForMode(door).imageURL

const getDoorVisualAssetForMode = (door) => getDoorVisualAsset(door, isMobileViewport.value)

const getDoorAlphaObjectStyle = (door, index) => {
  const rect = getDoorVisualRect(door, isMobileViewport.value)
  const asset = door?.visualAsset && typeof door.visualAsset === 'object' ? door.visualAsset : {}
  const picked = getDoorVisualAssetForMode(door)
  const style = rectToStyle(rect)
  if (style.display === 'none') return style
  const isBlink = highlightedDoorIndex.value === index
  const isHover = hoverEnabled.value && hoveredDoorIndex.value === index
  const opacity = Number.isFinite(+asset.opacity) ? Math.max(0, Math.min(1, +asset.opacity)) : 1
  const zIndex = Number.isFinite(+asset.zIndex) ? Math.max(0, Math.min(1000, Math.round(+asset.zIndex))) : 2
  return {
    ...style,
    opacity,
    zIndex,
    backgroundImage: `url("${String(picked.imageURL || '').replace(/"/g, '\\"')}")`,
    backgroundSize: asset.fit === 'cover' ? 'cover' : 'contain',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center center',
    boxShadow: isBlink
      ? `0 0 0 9999px ${blinkColor.value} inset`
      : (isHover ? `0 0 0 9999px ${hoverColor.value} inset` : 'none'),
  }
}

const normalizePoints = (door) => {
  const fallback = [
    { x: 10, y: 10 },
    { x: 20, y: 10 },
    { x: 20, y: 30 },
    { x: 10, y: 30 }
  ]
  const sourcePoints = (
    isMobileViewport.value &&
    Array.isArray(door?.mobilePoints) &&
    door.mobilePoints.length >= 3
  )
    ? door.mobilePoints
    : door?.points
  if (!sourcePoints || sourcePoints.length < 3) return fallback
  return sourcePoints.map((p) => ({
    x: clamp(Number.isFinite(+p.x) ? +p.x : 0),
    y: clamp(Number.isFinite(+p.y) ? +p.y : 0)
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
  const sourceLabelPoints = (
    isMobileViewport.value &&
    Array.isArray(door?.mobileLabelPoints) &&
    door.mobileLabelPoints.length >= 4
  )
    ? door.mobileLabelPoints
    : door?.labelPoints
  if (sourceLabelPoints?.length >= 4) {
    const normalized = sourceLabelPoints.map((point) => ({
      x: clamp(Number.isFinite(+point.x) ? +point.x : 0),
      y: clamp(Number.isFinite(+point.y) ? +point.y : 0)
    }))
    const minX = Math.min(...normalized.map((point) => point.x))
    const maxX = Math.max(...normalized.map((point) => point.x))
    const minY = Math.min(...normalized.map((point) => point.y))
    const maxY = Math.max(...normalized.map((point) => point.y))
    return [
      { x: minX, y: minY },
      { x: maxX, y: minY },
      { x: maxX, y: maxY },
      { x: minX, y: maxY }
    ]
  }

  const { x, y, centerX, centerY } = normalizeLabelEdge(door, points)
  const halfWidth = Math.max(6, Math.abs(x - centerX))
  const halfHeight = 2.6
  return [
    { x: clamp(centerX - halfWidth), y: clamp(centerY - halfHeight) },
    { x: clamp(centerX + halfWidth), y: clamp(centerY - halfHeight) },
    { x: clamp(centerX + halfWidth), y: clamp(centerY + halfHeight) },
    { x: clamp(centerX - halfWidth), y: clamp(centerY + halfHeight) }
  ]
}

const toPolygon = (points) => points.map((p) => `${p.x}% ${p.y}%`).join(', ')

const expandPolygonFromCenterPx = (points, expandXPx, expandYPx = expandXPx) => {
  if (!Array.isArray(points) || points.length < 3) return points
  const offsetX = Number.isFinite(expandXPx) ? Math.max(0, expandXPx) : 0
  const offsetY = Number.isFinite(expandYPx) ? Math.max(0, expandYPx) : 0
  if (offsetX <= 0 && offsetY <= 0) return points
  const width = imageWrapWidthPx.value
  const height = imageWrapHeightPx.value
  const hasSize = Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0
  if (!hasSize) return points
  const centerX = points.reduce((sum, p) => sum + p.x, 0) / points.length
  const centerY = points.reduce((sum, p) => sum + p.y, 0) / points.length
  return points.map((p) => {
    const dxPct = p.x - centerX
    const dyPct = p.y - centerY
    const dxPx = (dxPct / 100) * width
    const dyPx = (dyPct / 100) * height
    // Расширяем независимо по осям: X влияет на ширину, Y — на высоту.
    const sx = dxPx === 0 ? 0 : (dxPx > 0 ? 1 : -1)
    const sy = dyPx === 0 ? 0 : (dyPx > 0 ? 1 : -1)
    const nxPx = dxPx + sx * offsetX
    const nyPx = dyPx + sy * offsetY
    return {
      x: clamp(centerX + (nxPx / width) * 100),
      y: clamp(centerY + (nyPx / height) * 100)
    }
  })
}

const getDoorTouchHitStyle = (door) => {
  const points = normalizePoints(door)
  const padX = resolveMobileDoorTouchHitExpandPx('x')
  const padY = resolveMobileDoorTouchHitExpandPx('y')
  const inflated = expandPolygonFromCenterPx(points, padX, padY)
  return {
    clipPath: `polygon(${toPolygon(inflated)})`,
    background: 'transparent',
    pointerEvents: 'auto',
    zIndex: 1
  }
}

const getDoorStyle = (door, index) => {
  const points = normalizePoints(door)
  // labelPoints нужен только для отрисовки подписей, но кликабельная область должна совпадать с дверью.
  // Поэтому clipPath всегда строим по `points`.
  // const labelPoints = normalizeLabelPoints(door, points)
  const isBlink = highlightedDoorIndex.value === index
  const isHover = hoverEnabled.value && hoveredDoorIndex.value === index
  const expandX = resolveDoorBlinkExpandPx(door, 'x')
  const expandY = resolveDoorBlinkExpandPx(door, 'y')
  const drawPoints = isBlink ? expandPolygonFromCenterPx(points, expandX, expandY) : points
  const style = {
    // Важно: даже если `hideDoorBlock=true`, кликабельная область должна соответствовать двери (`points`),
    // иначе получается “кликабельная табличка вместо двери”.
    clipPath: `polygon(${toPolygon(drawPoints)})`,
    background: isBlink ? blinkColor.value : (isHover ? hoverColor.value : 'transparent'),
    transition: `background-color ${blinkStepMs.value}ms ease-in-out, clip-path ${blinkStepMs.value}ms ease-in-out`,
    // door-hitstack имеет pointer-events:none, поэтому для самой двери
    // явно включаем обработку событий (иначе на ПК ховер/клик идут только по табличке).
    pointerEvents: 'auto'
  }
  if (isMobileViewport.value) {
    style.zIndex = 2
  }
  return style
}


const getLabelStyle = (door) => {
  const points = normalizePoints(door)
  const labelPoints = normalizeLabelPoints(door, points)
  let centerX = labelPoints.reduce((sum, point) => sum + point.x, 0) / labelPoints.length
  const centerY = labelPoints.reduce((sum, point) => sum + point.y, 0) / labelPoints.length
  const rawW = Math.abs(labelPoints[1].x - labelPoints[0].x)
  const rawH = Math.abs(labelPoints[3].y - labelPoints[0].y)
  // Не раздувать до 10%: при узких полигонах рядом (ЭКГ / УЗИ) подписи наезжали друг на друга
  let widthPct = Math.min(92, Math.max(rawW, 2.8))
  const minWidthPx = resolveDoorLabelMinWidthPx(door)
  const minWidthPct = (Number.isFinite(minWidthPx) && minWidthPx > 0 && imageWrapWidthPx.value > 0)
    ? (minWidthPx / imageWrapWidthPx.value) * 100
    : 0
  if (minWidthPct > 0 && widthPct < minWidthPct) {
    if (isMobileViewport.value && door?.labelMinWidthUseCenter === true) {
      widthPct = Math.min(92, Math.max(widthPct, minWidthPct))
    } else {
      const anchors = getLabelMinWidthAnchors(door)
      const aIdx = clampAnchorIndex(anchors[0], labelPoints.length - 1)
      let bIdx = clampAnchorIndex(anchors[1], labelPoints.length - 1)
      if (bIdx === aIdx) {
        bIdx = aIdx === 0 ? 1 : 0
      }
      const ax = labelPoints[aIdx]?.x
      const bx = labelPoints[bIdx]?.x
      if (Number.isFinite(ax) && Number.isFinite(bx)) {
        const anchorEdgeX = Math.max(0, Math.min(100, (ax + bx) / 2))
        const expandToRight = anchorEdgeX >= centerX
        const maxWidthFromAnchor = expandToRight
          ? Math.max(0, anchorEdgeX)
          : Math.max(0, 100 - anchorEdgeX)
        widthPct = Math.min(92, maxWidthFromAnchor, Math.max(widthPct, minWidthPct))
        centerX = expandToRight
          ? (anchorEdgeX - widthPct / 2)
          : (anchorEdgeX + widthPct / 2)
      }
    }
  }
  const heightPct = Math.min(50, Math.max(rawH, 2.2))
  const fontPx = resolveDoorLabelFontPx(door)
  const borderPx = resolveDoorLabelBorderWidthPx(door)
  const useMobileFill = isMobileViewport.value && props.componentData?.useMobileImage === true
  const fillRaw = useMobileFill
    ? (sanitizeCorridorFrameFill(props.componentData?.labelsFrameFillMobile)
      || sanitizeCorridorFrameFill(props.componentData?.labelsFrameFillDesktop))
    : sanitizeCorridorFrameFill(props.componentData?.labelsFrameFillDesktop)
  const borderRaw = resolveLabelFrameBorderColorForDoor(door)
  return {
    left: `${centerX}%`,
    top: `${centerY}%`,
    width: `${widthPct}%`,
    minHeight: `${heightPct}%`,
    fontSize: `${fontPx}px`,
    border: `${borderPx}px solid transparent`,
    borderWidth: `${borderPx}px`,
    borderStyle: 'solid',
    borderColor: 'transparent',
    background: corridorLabelFrameBackgroundCss(fillRaw, borderRaw),
    fontFamily: labelsFontFamily.value,
    lineHeight: 1.18,
    transform: 'translate(-50%, -50%)'
  }
}

const onDoorHoverEnter = (index) => {
  hoveredDoorIndex.value = index
  log('hover enter', { index, door: summarizeDoor(doors.value[index]) })
}

const onDoorHoverLeave = () => {
  hoveredDoorIndex.value = null
  log('hover leave')
}

const summarizeDoor = (door) => ({
  buttonName: door?.buttonName || '',
  blurLabel: isDoorBlurred(door),
  hideDoorBlock: door?.hideDoorBlock === true,
  pointsLen: Array.isArray(door?.points) ? door.points.length : 0,
  labelPointsLen: Array.isArray(door?.labelPoints) ? door.labelPoints.length : 0
})

const alphaImageCache = new Map()

const loadAlphaImage = (url) => {
  const key = String(url || '').trim()
  if (!key) return Promise.resolve(null)
  if (alphaImageCache.has(key)) return alphaImageCache.get(key)
  const promise = new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = key
  })
  alphaImageCache.set(key, promise)
  return promise
}

const imageFitRatios = (img, localX, localY, width, height, fit = 'contain') => {
  if (!img?.naturalWidth || !img?.naturalHeight || !width || !height) return null
  if (fit !== 'contain' && fit !== 'cover') {
    return {
      xRatio: Math.max(0, Math.min(1, localX / width)),
      yRatio: Math.max(0, Math.min(1, localY / height)),
    }
  }
  const imageRatio = img.naturalWidth / img.naturalHeight
  const boxRatio = width / height
  const contain = fit === 'contain'
  const fitByWidth = contain ? boxRatio < imageRatio : boxRatio > imageRatio
  const drawnWidth = fitByWidth ? width : height * imageRatio
  const drawnHeight = fitByWidth ? width / imageRatio : height
  const offsetX = (width - drawnWidth) / 2
  const offsetY = (height - drawnHeight) / 2
  const x = localX - offsetX
  const y = localY - offsetY
  if (contain && (x < 0 || y < 0 || x > drawnWidth || y > drawnHeight)) return { outside: true }
  return {
    xRatio: Math.max(0, Math.min(1, x / drawnWidth)),
    yRatio: Math.max(0, Math.min(1, y / drawnHeight)),
  }
}

const readAlphaAtImage = (img, xRatio, yRatio, threshold) => {
  try {
    if (!img || !img.naturalWidth || !img.naturalHeight) return null
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    const sx = Math.max(0, Math.min(img.naturalWidth - 1, Math.floor(xRatio * img.naturalWidth)))
    const sy = Math.max(0, Math.min(img.naturalHeight - 1, Math.floor(yRatio * img.naturalHeight)))
    ctx.drawImage(img, sx, sy, 1, 1, 0, 0, 1, 1)
    const alpha = ctx.getImageData(0, 0, 1, 1).data[3]
    return alpha >= threshold
  } catch (error) {
    return null
  }
}

const isClickInsideFallbackPolygon = (event, door) => {
  const wrapRect = corridorImageWrap.value?.getBoundingClientRect?.()
  if (!wrapRect?.width || !wrapRect?.height) return true
  const point = {
    x: ((event.clientX - wrapRect.left) / wrapRect.width) * 100,
    y: ((event.clientY - wrapRect.top) / wrapRect.height) * 100,
  }
  return pointInPolygon(point, normalizePoints(door))
}

const onAlphaDoorClick = async (event, door, index) => {
  if (isDoorBlurred(door) || isTransitionLocked.value) return
  const asset = getDoorVisualAssetForMode(door)
  const url = String(asset.imageURL || '').trim()
  const alphaConfig = door?.alphaHitTest && typeof door.alphaHitTest === 'object' ? door.alphaHitTest : {}
  const enabled = alphaConfig.enabled !== false
  const threshold = Number.isFinite(+alphaConfig.threshold)
    ? Math.max(0, Math.min(255, Math.round(+alphaConfig.threshold)))
    : 8
  if (enabled && url) {
    const rect = event.currentTarget?.getBoundingClientRect?.()
    if (rect?.width && rect?.height) {
      const img = await loadAlphaImage(url)
      const ratios = img
        ? imageFitRatios(
          img,
          event.clientX - rect.left,
          event.clientY - rect.top,
          rect.width,
          rect.height,
          door?.visualAsset?.fit || 'contain'
        )
        : null
      if (ratios?.outside) return
      if (ratios) {
        const visible = readAlphaAtImage(img, ratios.xRatio, ratios.yRatio, threshold)
        if (visible === false) return
        if (visible === true) {
          await onDoorClick(door, index)
          return
        }
      }
    }
  }
  if (!isClickInsideFallbackPolygon(event, door)) return
  await onDoorClick(door, index)
}

const onDoorClick = async (door, index) => {
  if (isDoorBlurred(door) || isTransitionLocked.value) return
  isTransitionLocked.value = true
  log('click', { index, action: door?.action, door: summarizeDoor(door) })
  try {
    await playDoorClickSound()
    if (props.componentData.markCompletedDoors && doors.value[index]) {
      doors.value[index].isComplete = true
    }
    emit('action', door.action)
  } finally {
    // Если переход не произошел (или действие не меняет шаг), позволяем повторный клик.
    isTransitionLocked.value = false
  }
}

const clearBlinkTimers = () => {
  blinkTimeoutIds.value.forEach((id) => clearTimeout(id))
  blinkTimeoutIds.value = []
}

const scheduleBlink = (callback, delay) => {
  const timeoutId = setTimeout(callback, delay)
  blinkTimeoutIds.value.push(timeoutId)
}

const startDoorHintBlink = () => {
  clearBlinkTimers()
  highlightedDoorIndex.value = null
  if (!blinkOnEnter.value) return
  const doorIndex = doors.value.findIndex((door) => !isDoorBlurred(door))
  log('start blink', {
    blinkOnEnter: blinkOnEnter.value,
    blinkCycles: blinkCycles.value,
    blinkStepMs: blinkStepMs.value,
    chosenDoorIndex: doorIndex,
    doors: doors.value.map((d) => summarizeDoor(d))
  })
  if (doorIndex < 0) return

  let elapsed = 180 + BLINK_START_DELAY_MS
  for (let i = 0; i < blinkCycles.value; i += 1) {
    scheduleBlink(() => {
      highlightedDoorIndex.value = doorIndex
    }, elapsed)
    elapsed += blinkStepMs.value
    scheduleBlink(() => {
      highlightedDoorIndex.value = null
    }, elapsed)
    elapsed += blinkStepMs.value
  }
}

const playDoorClickSound = () => {
  const url = `${props.componentData?.doorClickSound?.audioURL || ''}`.trim()
  if (!url) return Promise.resolve()
  try {
    const audio = new Audio(url)
    return new Promise((resolve) => {
      let finished = false
      let fallbackTimer = null

      const finish = () => {
        if (finished) return
        finished = true
        if (fallbackTimer) {
          clearTimeout(fallbackTimer)
          fallbackTimer = null
        }
        resolve()
      }

      audio.addEventListener('ended', finish, { once: true })
      audio.addEventListener('error', finish, { once: true })

      // Playback itself can stay pending (media/network/browser suspension).
      // Set the deadline before play(), so sound can never lock the door.
      const playbackStartedAt = Date.now()
      fallbackTimer = setTimeout(finish, 700)
      audio.play()
        .then(() => {
          if (finished) return
          clearTimeout(fallbackTimer)
          const durationMs = Number.isFinite(audio.duration) && audio.duration > 0
            ? Math.ceil(audio.duration * 1000)
            : 1400
          // Сокращаем блокирующую паузу перед переходом примерно в 3 раза.
          const shortenedDelayMs = Math.max(120, Math.ceil(durationMs / 3))
          fallbackTimer = setTimeout(finish, Math.max(0, Math.min(700 - (Date.now() - playbackStartedAt), shortenedDelayMs)))
        })
        .catch(() => {
          finish()
        })
    })
  } catch (error) {
    // ignore playback errors (autoplay policy / unsupported format)
    return Promise.resolve()
  }
}

onMounted(() => {
  updateMobileViewportState()
  updateImageWrapWidth()
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateMobileViewportState)
    window.addEventListener('resize', updateImageWrapWidth)
  }
  startDoorHintBlink()
  log('mounted', {
    blinkOnEnter: blinkOnEnter.value,
    enableDoorHover: hoverEnabled.value,
    doors: doors.value.map((d) => summarizeDoor(d))
  })
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateMobileViewportState)
    window.removeEventListener('resize', updateImageWrapWidth)
  }
  clearBlinkTimers()
})
</script>

<style scoped>
/* Коридор — фон на всю отведённую область (высота от родителя / шага), без Fullscreen API */
.content-corridor {
  position: relative;
  width: 100%;
  flex: 1 1 0;
  min-height: 0;
}

.corridor-image-wrap {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.corridor-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: fill;
  display: block;
  pointer-events: none;
  user-select: none;
}

.door-hitstack {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.door-hitbox {
  position: absolute;
  inset: 0;
  border: 0;
  background: transparent;
  transition: background-color 0.48s ease-in-out, clip-path 0.22s ease;
  will-change: clip-path, background-color;
  cursor: pointer;
  padding: 0;
}

.door-hitbox:disabled {
  cursor: default;
  pointer-events: none;
}

.door-hitbox-touch {
  position: absolute;
  inset: 0;
  margin: 0;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  z-index: 1;
}

.door-hitbox-touch:disabled {
  cursor: default;
  pointer-events: none;
}

.door-alpha-object {
  position: absolute;
  margin: 0;
  border: 0;
  padding: 0;
  background-color: transparent;
  cursor: pointer;
  transition: box-shadow 0.24s ease, opacity 0.24s ease;
  -webkit-tap-highlight-color: transparent;
}

.door-alpha-object:disabled {
  cursor: default;
  pointer-events: none;
}

.door-label {
  position: absolute;
  appearance: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 6px solid transparent;
  border-radius: 3px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
  color: #2f2415;
  padding: 0.28em 0.42em;
  min-height: 0;
  font-weight: 700;
  text-align: center;
  white-space: normal;
  overflow-wrap: break-word;
  pointer-events: auto;
  cursor: pointer;
  z-index: 3;
}

.door-label.blurred {
  filter: blur(1.8px);
}

.door-label:disabled {
  cursor: default;
  pointer-events: none;
}

@media screen and (max-width: 480px) {
  .door-label {
    padding: 0.25em 0.35em;
  }
}
</style>
