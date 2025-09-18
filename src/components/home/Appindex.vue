<template>
  <div class="appindex-bg">
    <div class="greeting-container">
      <h1 class="greeting">{{ greeting }}</h1>
      <div class="hitokoto">
        <span ref="typewriterEl"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import Typewriter from 'typewriter-effect/dist/core';

const greeting = ref('');
const hitokoto = ref('一言占位');
const typewriterEl = ref(null);

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 9) return '早上好';
  if (hour >= 9 && hour < 12) return '上午好';
  if (hour >= 12 && hour < 14) return '中午好';
  if (hour >= 14 && hour < 18) return '下午好';
  if (hour >= 18 && hour < 22) return '晚上好';
  return '夜深了';
}

function runTypewriter(text) {
  if (!typewriterEl.value) return;
  // 清空内容
  typewriterEl.value.innerHTML = '';
  new Typewriter(typewriterEl.value, {
    loop: false,
    delay: 60,
  })
    .typeString(text)
    .start();
}

async function fetchHitokoto() {
  try {
    const res = await fetch('https://v1.hitokoto.cn');
    const data = await res.json();
    hitokoto.value = data.hitokoto;
    runTypewriter(hitokoto.value);
  } catch (e) {
    hitokoto.value = '一言获取失败';
    runTypewriter(hitokoto.value);
  }
}

onMounted(() => {
  greeting.value = getGreeting();
  runTypewriter(hitokoto.value);
  fetchHitokoto();
  // 设置body背景
  document.body.style.backgroundImage = "url('https://bing.img.run/rand.php')";
  document.body.style.backgroundSize = 'cover';
  document.body.style.backgroundPosition = 'center';
  document.body.style.backgroundRepeat = 'no-repeat';
});
onUnmounted(() => {
  // 移除body背景
  document.body.style.backgroundImage = '';
  document.body.style.backgroundSize = '';
  document.body.style.backgroundPosition = '';
  document.body.style.backgroundRepeat = '';
});
</script>

<style scoped>
.appindex-bg {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.greeting-container {
  text-align: center;
  color: #fff;
  text-shadow: 0 2px 8px rgba(0,0,0,0.6);
}

.greeting {
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 1rem;
}

.hitokoto {
  font-size: 1.5rem;
  margin-top: 0.5rem;
}

.content {
  margin-top: 0px !important;
}
</style>

