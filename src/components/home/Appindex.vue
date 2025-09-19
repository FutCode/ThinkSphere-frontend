<template>
  <div class="appindex-bg">
    <div class="greeting-container">
      <h1 class="greeting">{{ greeting }}</h1>
      <div class="hitokoto">
        <span ref="typewriterEl"></span>
      </div>
    </div>
  </div>
  <footer id="footer" class="footer-blur">
    <Transition name="fade" mode="out-in">
      <div class="power">
        <span class="footer-author">
          <span :class="startYear < fullYear ? 'c-hidden' : 'hidden'">思域前端由</span>
          <a href="https://www.anka2.top"  target="_blank">
            <!-- {{ siteAuthor }} -->不死鸟Anka
          </a> & <a href="https://www.dignity.team"  target="_blank">
            Bertrand
          </a>
           用♥打造
        </span>
      </div>
    </Transition>
  </footer>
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

a, .green {
    text-decoration: none;
    /* color: var(--color-text) !important; */
    color: #ffffff !important;
    transition: 0.4s;
    padding: 3px;
}

@media (hover: hover) {
    a:hover {
        background-color: hsla(150, 1%, 56%, 0.2); 
        color: #66ccff !important;
    }
}


.footer-blur {
  width: 100vw;
  position: relative;
  left: 0;
  bottom: 0;
  height: 46px;
  line-height: 46px;
  text-align: center;
  z-index: 100;
  font-size: 14px;
  word-break: keep-all;
  white-space: nowrap;
  backdrop-filter: blur(10px);
  background: rgba(0, 0, 0, 0.25);
  box-shadow: 0 -2px 16px 0 rgba(0,0,0,0.12);
}

.footer-blur .power {
  animation: fade 0.3s;
}

.footer-blur .fade-enter-active,
.footer-blur .fade-leave-active {
  transition: opacity 0.15s ease-in-out;
}

.footer-author {
  color: #ffffff;
  font-size: 16px;
}

@media (max-width: 720px) {
  .footer-blur {
    font-size: 0.9rem;
  }
}

@media (max-width: 560px) {
  .footer-blur .c-hidden {
    display: none;
  }
}

@media (max-width: 480px) {
  .footer-blur .hidden {
    display: none;
  }
}

</style>

