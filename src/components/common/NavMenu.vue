<template>
  <div>
    <el-menu
      :default-active="currentPath"
      :router="true"
      mode="horizontal"
      background-color="white"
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
      <el-input
        placeholder="快速搜索..."
        size=""
        style="width: auto; position: absolute; margin-top: 12px; right: 18%"
        v-model="keywords"
      >
       
      <template #prefix>
            <el-icon><Search /></el-icon>
        </template>
    </el-input>
        <a href="#nowhere" style="position:absolute; color: #222; right: 10%; padding: 15px;">更多功能</a>
</el-menu>
<el-main style="padding: 0px;">
    <router-view></router-view>
</el-main>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { Search } from '@element-plus/icons-vue'

// Reactive state
const navList = ref([
  { name: '/index', navItem: '首页' },
  { name: '/sphere', navItem: '笔记本' },
  { name: '/library', navItem: '图书馆' },
  { name: '/login', navItem: '管理中心' }
])
const keywords = ref('')

// Get route
const route = useRoute()

// Computed properties
const hoverBackground = computed(() => '#ffd04b')

const currentPath = computed(() => {
  const x = route.path.indexOf('/', 1)
  if (x !== -1) {
    return route.path.substring(0, x)
  }
  return route.path
})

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
</style>
