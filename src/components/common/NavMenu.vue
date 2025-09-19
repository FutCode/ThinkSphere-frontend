<template>
  <div>
    <el-menu
      :default-active="currentPath"
      :router="true"
      mode="horizontal"
      background-color="rgba(255, 255, 255, 0.8)"
      text-color="#222"
      active-text-color="#66ccff"
      style="min-width: 1300px"
    >
      <el-menu-item v-for="(item, i) in navList" :key="i" :index="item.name">
        {{ item.navItem }}
      </el-menu-item>
      <span style="position: absolute; padding-top: 10px; right: 43%; font-size: 20px; font-weight: normal"
        >Think Sphere - Your Mind Palace</span
      >
      <!-- prefix-icon="el-icon-search"图标找不到时会让前面空很宽一截 -->
       <!-- Invalid prop: validation failed. Expected one of ["", "default", "small", "large"], got value "medium".  -->
      <!-- <el-input
        placeholder="快速搜索..."
        size=""
        style="width: auto; position: absolute; margin-top: 12px; right: 18%"
        v-model="keywords"
      >
       
      <template #prefix>
            <el-icon><Search /></el-icon>
        </template>
    </el-input> -->
        <!-- <a href="#nowhere" style="position:absolute; color: #222; right: 10%; padding: 15px;">更多功能</a> -->
        <div
          class="username"
          :style="showusername === '未登录' ? 'position:absolute; color:#409EFF; right:10%; padding:16px; cursor:pointer; text-decoration:underline;' : 'position:absolute; color:#222; right:10%; padding:16px;'"
          @click="handleUsernameClick"
        >
          {{ showusername }}
        </div>
        <div v-if="showusername !== '未登录'" @click="logout" style="cursor:pointer;">
          <el-icon style="position:absolute;font-size: 40px;color: #222;margin-top: 9px;right: 7%;padding: 10px"><SwitchButton /></el-icon>
        </div>
</el-menu>
  </div>
</template>

<script setup>
const showusername = ref('未登录')
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { Search, SwitchButton } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import service from '@/utils/request'
import { storage } from '@/store/store'
import { ElMessage } from 'element-plus';

try {
  var saved_username = storage.get('username')
  if (saved_username != 'username') {
    showusername.value = saved_username
  } else {
    showusername.value = '未登录'
  }
} catch (error) {
  console.log(error)
}
// Reactive state
const navList = ref([
  { name: '/index', navItem: '首页' },
  { name: '/notebook', navItem: '笔记本' },
  { name: '/library', navItem: '图书馆' },
  { name: '/admin', navItem: '管理中心' }
])
const keywords = ref('')

// Get route
const route = useRoute()

// Computed properties
const hoverBackground = computed(() => '#ffd04b')

const currentPath = computed(() => {
  // 直接返回当前路径，因为我们的菜单项 name 就是完整路径
  return route.path
})

const router = useRouter()
function handleUsernameClick() {
  if (showusername.value === '未登录') {
    router.replace('/login')
  }
}
function logout() {
  service.get('/logout').then(resp => {
    if (resp.code === 200) {
      storage.remove('username')
      storage.remove('password')
      ElMessage.success({message: "感谢使用，再见！"});
      router.replace('/login')
    }
  })
}
</script>

<style scoped>
a {
  text-decoration: none;
  
}

@media (hover: hover) {
    a:hover {
        background-color: hsla(150, 1%, 56%, 0.2); 
        color: #66ccff !important;
    }
}
span {
  pointer-events: none;
}
/* 控制输入框前缀图标的大小和位置 */
:deep(.el-input .el-input__prefix) {
  margin-left: 0px;       /* 让图标稍微贴边，不会占太宽 */
  display: flex;
  align-items: center;    /* 垂直居中 */
}

:deep(.el-input .el-input__prefix .el-icon) {
  font-size: 16px;        /* 调小图标大小（默认是 1em ≈ 20px，可以改成 14px~16px） */
  color: #909399;         /* 颜色柔和点，和 placeholder 匹配 */
}

:deep(.el-input__inner) {
  background-color: transparent;
}
</style>
