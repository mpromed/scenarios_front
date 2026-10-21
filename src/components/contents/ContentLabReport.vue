<template>
  <div class="lab-report-shell">
    <div class="lab-report">
      <div v-if="normalizedTitle" class="lab-report__title">{{ normalizedTitle }}</div>
      <div v-if="normalizedSubtitle" class="lab-report__subtitle">{{ normalizedSubtitle }}</div>

      <div v-if="reportImagesList.length" class="lab-report__images">
        <div class="lab-report__images-inner">
          <div
            v-for="(imageData, index) in reportImagesList"
            :key="index"
            class="lab-report__image-item"
          >
            <div class="lab-report__image-frame" @click="openModalImage(imageData.imageURL)">
              <img
                :src="imageData.imageURL"
                class="lab-report__image-img"
                :alt="imageData.label || ''"
              >
            </div>
            <div v-if="imageData.label" class="lab-report__image-label">{{ imageData.label }}</div>
          </div>
        </div>
      </div>

      <ModalImage
        v-if="showModalImage"
        :imageURL="clickedImageURL"
        @closeModal="closeModalImage"
      />

      <div v-if="orderedItems.length" class="lab-report__rows">
        <template v-for="(item, index) in orderedItems">
          <div
            v-if="item.type === 'row'"
            :key="`row-${index}`"
            class="lab-report__row"
            :class="{
              'lab-report__row--balanced': shouldUseBalancedRow(item?.row?.name, item?.row?.value),
              'lab-report__row--last-in-block': item.row?.isLastRow === true,
            }"
            :style="rowStyle(item?.row?.textColor)"
          >
            <div
              class="lab-report__name"
              :class="{ 'lab-report__name--continuation': isContinuationRow(index, item) }"
            >
              {{ isContinuationRow(index, item) ? '' : item.row.name }}
            </div>
            <div
              class="lab-report__value"
              :class="{ 'lab-report__value--long': isLongValue(item?.row?.value) }"
            >{{ displayRowValue(item?.row?.value) }}</div>
          </div>
          <div v-else-if="item.type === 'section'" :key="`section-${index}`" class="lab-report__section">
            <span :style="rowStyle(item?.section?.textColor || item?.textColor)">
              {{ (item?.section?.title ?? item?.text ?? '') }}
            </span>
          </div>
          <div v-else-if="item.type === 'note'" :key="`note-${index}`" class="lab-report__note lab-report__note--inline">
            <span :style="rowStyle(item?.textColor)">{{ item.text }}</span>
          </div>
          <div v-else-if="item.type === 'image'" :key="`img-${index}`" class="lab-report__images lab-report__images--inline">
            <div class="lab-report__images-inner lab-report__images-inner--inline">
              <div
                v-for="(imageData, imgIndex) in item.image.imagesList"
                :key="`${index}-${imgIndex}`"
                class="lab-report__image-item"
              >
                <div class="lab-report__image-frame" @click="openModalImage(imageData.imageURL)">
                  <img
                    :src="imageData.imageURL"
                    class="lab-report__image-img"
                    :alt="imageData.label || ''"
                  >
                </div>
                <div v-if="imageData.label" class="lab-report__image-label">{{ imageData.label }}</div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <div v-else class="lab-report__rows">
        <div
          v-for="(row, index) in componentData.rows || []"
          :key="index"
          class="lab-report__row"
          :class="{ 'lab-report__row--balanced': shouldUseBalancedRow(row?.name, row?.value) }"
          :style="rowStyle(row?.textColor)"
        >
          <div class="lab-report__name">{{ row.name }}</div>
          <div
            class="lab-report__value"
            :class="{ 'lab-report__value--long': isLongValue(row?.value) }"
          >{{ displayRowValue(row?.value) }}</div>
        </div>
      </div>

      <div v-if="componentData.note" class="lab-report__note">{{ componentData.note }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import ModalImage from '@/components/contents/ModalImage.vue'
import { useGlobalStore } from '@/stores/globalStore.js'

const props = defineProps(['componentData', 'testStyle'])

const globalStore = useGlobalStore()
const showModalImage = ref(false)
const clickedImageURL = ref('')

const hiddenHeadings = new Set([
  'Лабораторный бланк',
  'Результаты лабораторных исследований'
])

const normalizedTitle = computed(() => {
  const value = `${props.componentData?.title || ''}`.trim()
  if (!value || hiddenHeadings.has(value)) return ''
  return value
})

const normalizedSubtitle = computed(() => {
  const value = `${props.componentData?.subtitle || ''}`.trim()
  if (!value || hiddenHeadings.has(value)) return ''
  return value
})

const reportImagesList = computed(() => {
  const list = props.componentData?.imagesList
  if (!Array.isArray(list)) return []
  return list.filter((item) => item && item.imageURL)
})

const orderedItems = computed(() => {
  const items = props.componentData?.orderedItems
  if (!Array.isArray(items)) return []
  return items.filter((item) => item && (
    item.type === 'row' ||
    item.type === 'image' ||
    item.type === 'section' ||
    item.type === 'note'
  ))
})

const imagesWidthPercent = computed(() => {
  const raw = props.componentData?.reportImagesWidthPercent ?? props.componentData?.imagesWidthPercent
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? `${n}%` : '100%'
})

const imagesWidthPercentSmall = computed(() => {
  const raw = props.componentData?.reportImagesWidthPercentSmall ?? props.componentData?.imagesWidthPercentSmall
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? `${n}%` : imagesWidthPercent.value
})

const imagesWidthPercentMobile = computed(() => {
  const raw = props.componentData?.reportImagesWidthPercentMobile ?? props.componentData?.imagesWidthPercentMobile
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? `${n}%` : '100%'
})

const imageItemWidthPercent = computed(() => {
  const len = reportImagesList.value.length || 1
  return `${100 / len}%`
})

const clickEnlargeEnabled = computed(() => props.componentData?.reportImagesClickEnlarge === true)
const LONG_VALUE_SAMPLE = 'Общий холестерин — 6,2 ммоль/л, ЛНП — 4,1 ммоль/л, ТГ — 2,0 ммоль/л.'
const LONG_VALUE_THRESHOLD = LONG_VALUE_SAMPLE.length

const decodeHtmlEntities = (value) => {
  const raw = String(value ?? '')
  if (!raw) return ''
  const textarea = document.createElement('textarea')
  textarea.innerHTML = raw
  return textarea.value
}

const isLongValue = (value) => decodeHtmlEntities(value).trim().length > LONG_VALUE_THRESHOLD
const LONG_NAME_THRESHOLD = 42
const isLongName = (name) => decodeHtmlEntities(name).trim().length > LONG_NAME_THRESHOLD
const shouldUseBalancedRow = (name, value) => isLongName(name) && isLongValue(value)
const isContinuationRow = (index, item) => {
  if (!item || item.type !== 'row' || index <= 0) return false
  const prev = orderedItems.value[index - 1]
  if (!prev || prev.type !== 'row') return false
  return String(prev?.row?.name || '').trim() === String(item?.row?.name || '').trim()
}
const displayRowValue = (value) => {
  const v = decodeHtmlEntities(value).trim()
  return v || 'В норме.'
}

const openModalImage = (imageURL) => {
  if (!imageURL) return
  if (document.documentElement.clientWidth >= 480 && clickEnlargeEnabled.value) {
    clickedImageURL.value = imageURL
    showModalImage.value = true
    globalStore.scrollDisabled = true
  }
}

const closeModalImage = () => {
  showModalImage.value = false
  globalStore.scrollDisabled = false
}

const rowStyle = (textColor) => {
  const v = String(textColor || '').trim()
  if (!v) return {}
  return { color: v }
}
</script>

<style scoped>
/* Родитель на всю ширину без margin; центрирование карточки — flex, чтобы не раздувать внешний блок */
.lab-report-shell {
  display: flex;
  justify-content: center;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.lab-report {
  width: 100%;
  max-width: 980px;
  margin: 0;
  flex: 0 1 auto;
  min-width: 0;
  border: 2px solid #9db1c7;
  border-radius: 12px;
  background: #e2e7ee;
  padding: 18px;
  box-sizing: border-box;
  color: v-bind("testStyle.textColor");
  font-family: Inter, 'Segoe UI', Roboto, Arial, sans-serif;
  overflow-x: clip;
}

.lab-report__title {
  text-align: center;
  font-size: 30px;
  font-weight: 700;
  margin-bottom: 8px;
}

.lab-report__subtitle {
  text-align: center;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 12px;
}

.lab-report__images {
  margin-bottom: 14px;
}

.lab-report__images-inner {
  display: flex;
  justify-content: space-around;
  align-items: flex-start;
  width: v-bind('imagesWidthPercent');
  max-width: 100%;
  margin: 0 auto;
  flex-wrap: wrap;
  gap: 8px;
}

.lab-report__image-item {
  width: v-bind('imageItemWidthPercent');
  min-width: 0;
  padding: 4px;
  box-sizing: border-box;
}

.lab-report__image-frame {
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  border: 1px solid #d7deea;
}

.lab-report__image-img {
  display: block;
  width: 100%;
  height: auto;
  max-height: min(55vh, 520px);
  object-fit: contain;
}

.lab-report__image-label {
  padding-top: 4px;
  font-size: 16px;
  line-height: 1.3;
  text-align: center;
}

.lab-report__rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  overflow-x: clip;
}

.lab-report__row {
  display: grid;
  /* Относительные доли убирают "съезжание" и внутренний горизонтальный скролл */
  grid-template-columns: minmax(0, 42%) minmax(0, 58%);
  gap: 16px;
  align-items: center;
  font-size: 24px;
  line-height: 1.35;
  background: #ffffff;
  border: 1px solid #d7deea;
  border-radius: 10px;
  padding: 8px 12px;
  min-width: 0;
  overflow-x: clip;
}

.lab-report__row--balanced {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.lab-report__name {
  font-weight: 500;
  min-width: clamp(7rem, 18vw, 13rem);
  overflow-wrap: normal;
  word-break: normal;
  background: transparent;
}

.lab-report__name--continuation {
  color: transparent;
  user-select: none;
}

.lab-report__value {
  font-weight: 700;
  text-align: right;
  min-width: clamp(12rem, 30vw, 20rem);
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  background: transparent;
  border-radius: 8px;
  padding: 2px 6px;
}

.lab-report__value--long {
  text-align: left;
}

.lab-report__note {
  margin-top: 12px;
  font-size: 24px;
  font-weight: 500;
  line-height: 1.35;
  color: v-bind('testStyle.textColor');
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #d7deea;
  background: #ffffff;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.lab-report__note--inline {
  margin-top: 0;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #d7deea;
  background: #ffffff;
  white-space: pre-line;
}

.lab-report__section {
  font-size: 22px;
  line-height: 1.35;
  font-weight: 700;
  padding: 6px 2px 2px;
}

/* Стык «блок под заголовком секции» ↔ строки без секции (orderedItems из конструктора / GigaChat). */
.lab-report__row--last-in-block {
  margin-bottom: 12px;
}

@media (max-width: 1000px) {
  .lab-report__images-inner {
    width: v-bind('imagesWidthPercentSmall');
  }
}

@media (max-width: 480px) {
  .lab-report__title {
    font-size: 22px;
  }
  .lab-report__subtitle {
    font-size: 18px;
  }
  .lab-report__images-inner {
    width: v-bind('imagesWidthPercentMobile');
    flex-wrap: wrap;
  }
  .lab-report__image-item {
    width: 100%;
  }
  .lab-report__row {
    font-size: 18px;
    grid-template-columns: 1fr;
    gap: 2px;
  }
  .lab-report__value {
    text-align: left;
    min-width: 0;
  }
  .lab-report__note {
    font-size: 18px;
  }
  .lab-report__section {
    font-size: 18px;
  }
}
</style>
