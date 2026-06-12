<template>
  <div class="content-transfers">
    <div class="transfer-buttons">
      <div
        v-for="(transfer, index) in props.componentData.transfersList"
        :key="index"
        @click="selectTransfer(index)"
        class="transfer-button"
        :class="{'transfer-button-selected': transfer.isSelected}"
      >
        {{ transfer.buttonName }}
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref } from 'vue'
  const props = defineProps(['componentData'])
  
  const selectTransfer = (index) => {
    for (let i = 0; i < props.componentData.transfersList.length; i++) {
      props.componentData.transfersList[i].isSelected = false
    }
    props.componentData.transfersList[index].isSelected = true
  }

</script>

<style>
  .content-transfers{
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
  }
  .transfer-buttons{
    display: grid;
    grid-template-columns: 1fr 1fr;
    row-gap: 20px;
    column-gap: 40px;
    margin-top: 10px;
    margin-bottom: 10px;
    width: 90%;    
  }
  .transfer-button{
    width: 100%;
    border: 1px solid black;
    border-radius: 2px;

    padding-left: 35px;
    padding-right: 35px;
    box-sizing: border-box;
    cursor: pointer;

    min-height: 78px;
    border: 1px solid #787D7F;
    display: flex;
    align-items: center;
    font-family: 'Montserrat';
    font-style: normal;
    font-weight: 400;
    font-size: 19px;
    line-height: 23px;
    color: #121717;
  }
  .transfer-button-selected{
    background: #5735ac;
    border: 1px solid #5735ac;
    color: #fff9f2;
  }
</style>