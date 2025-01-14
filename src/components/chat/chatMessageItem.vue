<template>
  <div class="message-item"
  :class="[{'message-item-left':speakerNumber===1}, {'message-item-right':speakerNumber===2}, {'message-item-center':speakerNumber===3}]"
  >

    <div class="message-container message-item-left" v-if="speakerNumber===1">
      <div class="message-image-comtainer">
        <!-- <img src="@/assets/images/chatPatient.svg" alt="" class="message-image"> -->
        <img :src="chatStyles.chatSecondPersonImage" alt="" class="message-image">
      </div>
      <div class="left-message">
        {{ messageText }}
      </div>
    </div>
    
    <div class="message-container message-item-right" v-if="speakerNumber===2">
      <div class="right-message">
        {{ messageText }}
      </div>
      <div class="message-image-comtainer">
        <!-- <img src="@/assets/images/chatDoctor.svg" alt="" class="message-image"> -->
        <img :src="chatStyles.chatFirstPersonImage" alt="" class="message-image">
      </div>      
    </div>

    <div class="message-container message-item-center" v-if="speakerNumber===3">
      <div class="center-message">
        {{ messageText }}
      </div>      
    </div>

    <!-- <div
      v-if="speakerNumber===2"
      class="right-message">
        {{ messageText }}
    </div>
    <div
      v-if="speakerNumber===2"
      class="message-image-comtainer"
    >
      <img src="@/assets/images/chatDoctor.svg" alt="" class="message-image">
    </div> -->
    
  </div>
</template>

<script setup>
  const props = defineProps(["messageText", "speakerNumber", "chatStyles"])
</script>

<style>
.message-item{
  display: flex;
  align-items: center;
  margin-bottom: 20px;  
}
.message-item-left{
  justify-content: start;
}
.message-item-right{
  justify-content: end;
}
.message-item-center{
  justify-content: center;
}

.message-container{
  display: flex;
  align-items: end;
  width: 100%;
}
.message-image-comtainer{
  width: 40px;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: end;
}
.message-image{
  width: 100%;
}

.left-message{
  /* width: 725px; */
  /* width: 93%; */  
  width: calc(100% - 90px);
  max-width: 700px;
  min-height: 52px;
  border-radius: 9px 9px 9px 0px;
  /* border: 1px solid #C40026; */
  /* background-color: #FFBFCB; */
  background-color: v-bind("chatStyles.messagesBackgroundPatientColor");
  position:relative;
  left: 50px;
  display: flex;
  padding-top: 16px;
  padding-bottom: 16px;
  padding-left: 20px;
  padding-right: 20px;
  box-sizing: border-box;
  align-items: center;

  font-family: Inter;
  font-size: 16px;
  font-weight: 400;
  line-height: 19.36px;
  text-align: left;  
  color: v-bind("chatStyles.messagesTextPatientColor");
}
.left-message:before {
	border:25px solid transparent;
  border-bottom: 0px solid transparent;
	/* border-right-color:#C40026; */
	position:absolute;
	bottom:-1px;
	left:-50px;
	content:'';
}
.left-message:after {
	border:25px solid transparent;
  border-bottom: 0px solid transparent;
	/* border-right-color: #FFBFCB; */
  border-right-color: v-bind("chatStyles.messagesBackgroundPatientColor");  
	position:absolute;
	bottom: 0px;
	left:-49px;
	content: '';
}
.right-message{
  /* width: 725px; */
  /* width: 93%; */
  width: calc(100% - 90px);
  max-width: 700px;
  min-height: 52px;
  border-radius: 9px 9px 0px 9px;
  /* border: 1px solid #00395E; */
  /* background-color: #C0D9FE; */
  background-color: v-bind("chatStyles.messagesBackgroundDoctorColor");
  position:relative;
  left: -50px;

  font-family: Inter;
  font-size: 16px;
  font-weight: 400;
  line-height: 19.36px;
  text-align: left;

  display: flex;
  padding-top: 16px;
  padding-bottom: 16px;
  padding-left: 20px;
  padding-right: 20px;
  box-sizing: border-box;
  align-items: center;
  color: v-bind("chatStyles.messagesTextDoctorColor");
}
.right-message:before {
	border:25px solid transparent;
  border-bottom: 0px solid transparent;
	/* border-left-color:#00395E; */
	position:absolute;
	bottom:-1px;
	right:-50px;
	content:'';
}
.right-message:after {
	border:25px solid transparent;
  border-bottom: 0px solid transparent;
	/* border-left-color: #C0D9FE; */
  border-left-color: v-bind("chatStyles.messagesBackgroundDoctorColor");
	position:absolute;
	bottom: 0px;
	right: -49px;
	content: '';
}
.center-message{
  width: 100%;
  min-width: 750px;
  max-width: 1000px;
  min-height: 52px;
  border-radius: 9px 9px 9px 9px;
  border: 1px solid #000000;
  background-color: #EFEFEF;

  font-family: Inter;
  font-size: 16px;
  font-weight: 400;
  line-height: 19.36px;
  text-align: left;

  display: flex;
  padding-top: 16px;
  padding-bottom: 16px;
  padding-left: 20px;
  padding-right: 20px;
  box-sizing: border-box;
  align-items: center;  
  
}

@media screen and (max-width: 1320px){
  .left-message{
    max-width: none;
  }
  .right-message{
    max-width: none;
  }
  .center-message{
    min-width: auto;
    /* max-width: none; */
  }
}

@media screen and (max-width: 768px){
  .left-message{
    min-height: 34px;
    width: 100%;

    font-size: 12px;
    line-height: 14px;

    padding-top: 10px;
    padding-bottom: 10px;
    padding-left: 7px;
    padding-right: 7px;
    left: 15px;
  }
  .left-message:before {
    border:20px solid transparent;
    border-bottom: 0px solid transparent;
    /* border-right-color:#C40026; */
    position:absolute;
    bottom:-1px;
    left:-35px;
    content:'';
  }
  .left-message:after {
    border:20px solid transparent;
    border-bottom: 0px solid transparent;
    /* border-right-color: #FFBFCB; */
    border-right-color: v-bind("chatStyles.messagesBackgroundPatientColor");  
    position:absolute;
    bottom: 0px;
    left:-34px;
    content: '';
  }


  .right-message{
    min-height: 34px;
    width: 100%;

    font-size: 12px;
    line-height: 14px;

    padding-top: 10px;
    padding-bottom: 10px;
    padding-left: 7px;
    padding-right: 7px;
    left: -15px;
  }

  .right-message:before {
    border:20px solid transparent;
    border-bottom: 0px solid transparent;
    /* border-left-color:#00395E; */
    position:absolute;
    bottom:-1px;
    right:-35px;
    content:'';
  }
  .right-message:after {
    border:20px solid transparent;
    border-bottom: 0px solid transparent;
    /* border-left-color: #C0D9FE; */
    border-left-color: v-bind("chatStyles.messagesBackgroundDoctorColor");
    position:absolute;
    bottom: 0px;
    right: -34px;
    content: '';
  }

  .center-message{
    min-width: auto;
    max-width: auto;
    font-size: 12px;
    line-height: 14px;

    padding-top: 10px;
    padding-bottom: 10px;
    padding-left: 7px;
    padding-right: 7px;
    
    width: 100%;
  }

  
  
  .message-item{
    margin-bottom: 10px;  
  }
  .message-container{
    width: calc(100% - 15px);
  }

  .message-image-comtainer{
    width: 30px;
  }


}


</style>