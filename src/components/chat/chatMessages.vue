<template>
  <div class="message-list">

    <chatMessageItem
      v-for="message in messageList"
      :messageText = message.text
      :speakerNumber = message.speakerNumber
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
import chatMessageItem from '@/components/chat/chatMessageItem.vue'
  const props = defineProps(["messageList"])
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