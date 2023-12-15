<template lang="pug">
div
  | {{ formattedTime.minutes }} : {{ formattedTime.seconds }}
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, defineProps } from 'vue';

const props = defineProps(['time']);

const currentTotalSeconds = ref(props.time * 60);
const currentMinutes = ref(Math.floor(currentTotalSeconds.value / 60));
const currentSeconds = ref(currentTotalSeconds.value % 60);
let timerId;

const countdownTimer = () => {
  if (currentTotalSeconds.value === 0) {
    clearInterval(timerId);
  } else {
    currentTotalSeconds.value -= 1;
    currentMinutes.value = Math.floor(currentTotalSeconds.value / 60);
    currentSeconds.value = currentTotalSeconds.value % 60;
  }
};

const startTimer = () => {
  timerId = setInterval(countdownTimer, 1000);
};

const formattedTime = {
  get minutes() {
    return currentMinutes.value;
  },
  get seconds() {
    return currentSeconds.value;
  },
};

onMounted(() => {
  startTimer();
});

onBeforeUnmount(() => {
  clearInterval(timerId);
});
</script>
  
