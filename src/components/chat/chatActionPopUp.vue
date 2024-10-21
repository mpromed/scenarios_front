<template>
  <div class="chat-popup-wrapper">
    <div class="chat-popup-container">
      <div class="popup-header">
        Внимание!
      </div>
      <div class="popup-text">
        {{ popUpText }}
      </div>
      <div class="popup-footer">
        <button
          @click = clickButton()
          class="popup-button"
        >
          Понятно
        </button>
      </div>
      
    </div>
  </div>
</template>

<script setup>
  const props = defineProps(["popUpText"])
  const emit = defineEmits(["closePopup"])
  const clickButton = () => {
    emit("closePopup")
  }
</script>

<style>
.chat-popup-wrapper{
  position: fixed;
  display: flex;
  left: 0;
  top: 0;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}
.chat-popup-container{
  width: 800px;
  min-height: 300px;
  border: 2px solid black;
  background-color: #FFDFBA;
  padding-left: 130px;
  padding-right: 130px;
  padding-top: 60px;
  padding-bottom: 60px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}
.popup-header{
  font-family: Inter;
  font-size: 24px;
  font-weight: 400;
  line-height: 29.05px;
  text-align: center;
}
.popup-text{
  font-family: Inter;
  font-size: 20px;
  font-weight: 400;
  line-height: 24.2px;
  text-align: left;
  flex-grow: 1;
}
.popup-footer{
  display: flex;
  justify-content: center;  
  align-items: end;
}
.popup-button{
  width: 260px;
  height: 50px;
  background-color: #00395E;
  color: #FFFFFF;
  border-radius: 8px;

  font-family: Inter;
  font-size: 24px;
  font-weight: 400;
  line-height: 29.05px;
  text-align: center;
  cursor: pointer;
}

</style>