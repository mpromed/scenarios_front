<template>

<div class="accept-checkbox">
  <div 
    @click="changeAccept"
    class="accept-checkbox-rectangle">
      <img 
      v-if="componentData.isAccepted"
      src="@/assets/images/acceptCheckMark.svg" alt="check mark">
  </div>

  <div
    v-html="props.componentData.text"
    @click="changeAccept"
    class="accept-checkbox-text">
    
  </div>
</div>

</template>

<script setup>
const props = defineProps(['componentData'])
const changeAccept = () => {
  props.componentData.isAccepted = !props.componentData.isAccepted
}
</script>

<style scoped>
.content-accept{
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  
  margin-top: 15px;
  margin-bottom: 15px;
  flex-grow: 1;
  color: #0F3A62;
}

.accept-checkbox{
  display: flex;
  padding-top: 25px;
}
.accept-checkbox-rectangle{
  width: 25px;
  height: 25px;
  background: #FFFFFF;
  border: 1px solid #000000;
  border-radius: 2px;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
}
.accept-check-mark{
  position: absolute;
}
.accept-checkbox-text{
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: 400;
  font-size: 16px;
  line-height: 20px;
  color: #C83737;
  margin-left: 13px;
  cursor: pointer;
}

@media screen and (max-width: 480px){
  .accept-checkbox-rectangle{
    width: 20px;
    height: 20px;
  }
}
</style>