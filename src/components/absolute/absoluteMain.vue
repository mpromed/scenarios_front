<template lang="pug">
//- div {{viewportWidth}}
//- div {{viewportHeight}}
//- div {{absoluteData}}
div(class="absolute-main-wrapper" :style="stylesAbsoluteMain()")
  //- div(class="absolute-image-wrapper")
  //-   img(src="https://dev2.med-game.ru/files/test-445/фон2_дом_КШ-min.jpg" class="img-back")
  div(v-if="absoluteData.absoluteContent" class="content-wrapper" :style="contentWindowSize")
    div(v-for="content, index in absoluteData.absoluteContent" :key="index")
      component(:is="componentId(content.componentName)" :componentData="content.componentData")
</template>

<script setup>
  import { ref, defineAsyncComponent, onMounted, onUnmounted } from 'vue'

  const props = defineProps(['absoluteData'])

  const viewportWidth = ref(window.innerWidth)
  const viewportHeight = ref(window.innerHeight)
  // const backgroundImageWrapper = ref({
  //   width
  // })

  const contentWindowSize = ref({
    width: `${viewportWidth.value}px`,
    height: `${viewportHeight.value}px`
  })


  const componentId = (componentName) => {
  if (componentName==="ContentAbsoluteText") {
    return defineAsyncComponent(() => import(`/src/components/absolute/ContentAbsoluteText.vue`))
  }
  else if (componentName==="ContentAbsoluteImage") {
    return defineAsyncComponent(() => import(`/src/components/absolute/ContentAbsoluteImage.vue`))
  }  
  // return defineAsyncComponent(() => import(`/src/components/absolute/${componentName}.vue`))
  }

  const stylesAbsoluteMain = () => {    
    return ({
      'background-image': `url(${props.absoluteData.absoluteBlockParams.backgroundImage.imageURL})`
    })
  }

  const computeScale = () => {
    // contentWindowSize.value.width = `${viewportWidth.value}px`
    // contentWindowSize.value.height = `${viewportHeight.value}px`

    contentWindowSize.value.width = "1920px"
    contentWindowSize.value.height = "1080px"

    const ratioX = viewportWidth.value*0.00052083333 ///1920

    const ratioY = viewportHeight.value*0.00092592592 ///1080
    let lowValue = 0

    if (ratioX >= ratioY) {
      lowValue = ratioY
      // imgHeight.value = 
    }
    else {
      lowValue = ratioX
    }

    // biggestSide

    // console.log("x: ", ratioX);
    // console.log("y: ", ratioY);

    contentWindowSize.value.transform = `scale(${lowValue}, ${lowValue})`;

  }

  onMounted(() => {
    window.addEventListener('resize', () => {
      viewportWidth.value = window.innerWidth
      viewportHeight.value = window.innerHeight
      computeScale()
      })
    computeScale()
  })
  onUnmounted(() => {
    window.removeEventListener('resize', () => {
      viewportWidth.value = window.innerWidth
      viewportHeight.value = window.innerHeight
      })
  })

</script>

<style>
.absolute-main-wrapper{
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-position: center center;
  background-size: 100% auto;
  background-repeat: no-repeat;

  /* background: url("https://dev2.med-game.ru/files/test-445/фон2_дом_КШ-min.jpg") */
  /* transform: scale(1.2,1.2) */
}
.content-wrapper{
  position: absolute;
  border: solid;
  box-sizing: border-box;  
  /* transform-origin: top left; */
}

.img-back {
  position: absolute;
  z-index: -2;
}
</style>