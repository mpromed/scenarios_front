<template>
  <div class="message-list" ref="elMessageList">

    <chatMessageItem
      v-for="message in messageList"
      :messageText = message.text
      :speakerNumber = message.speakerNumber
      :chatStyles = "chatStyles"
    />

    <!-- <div
      v-for="message in messageList"
      class="message-item"
      :class = "[{'left-message':  message.speakerNumber===1},
      {'right-message':  message.speakerNumber===2}]"
    >

      
      {{ message.text }}
    </div> -->
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import chatMessageItem from '@/components/chat/chatMessageItem.vue'
  const props = defineProps(["messageList", "needScrollMessageList", "chatStyles"])
  const emit = defineEmits(["offNeedScroll"])
  const elMessageList = ref(null)

  console.log(props.chatStyles);  

  const scrollDown = () => {    
    elMessageList.value.scrollTop = elMessageList.value.scrollHeight
  }

  watch(props.messageList, async (newMessageList, oldMessageList) => {
    await sleep(10)
    scrollDown()
  })

  const sleep = (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }


</script>

<style>
.message-list{
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 750px;
  overflow-y: auto;
}
/* .left-message{
justify-content: start;
}
.right-message{
justify-content: end;
} */
</style>