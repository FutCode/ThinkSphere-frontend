<template>
  <el-menu
    class="categories"
    default-active="0"
    @select="handleSelect"
    active-text-color="#66ccff"
  >
    <el-menu-item index="0">
      <el-icon><Menu /></el-icon>
      <span>全部</span>
    </el-menu-item>
    <el-menu-item index="1">
      <el-icon><Menu /></el-icon>
      <span>文学</span>
    </el-menu-item>
    <el-menu-item index="2">
      <el-icon><Menu /></el-icon>
      <span>流行</span>
    </el-menu-item>
    <el-menu-item index="3">
      <el-icon><Menu /></el-icon>
      <span>文化</span>
    </el-menu-item>
    <el-menu-item index="4">
      <el-icon><Menu /></el-icon>
      <span>生活</span>
    </el-menu-item>
    <el-menu-item index="5">
      <el-icon><Menu /></el-icon>
      <span>经管</span>
    </el-menu-item>
    <el-menu-item index="6">
      <el-icon><Menu /></el-icon>
      <span>科技</span>
    </el-menu-item>
  </el-menu>
</template>

<script setup>
import { Menu } from '@element-plus/icons-vue'

function handleSelect(index) {
  console.log('选中菜单项：', index)
}
</script>

<style scoped>
.categories {
  width: 200px;
  margin-top: 20px;
}
</style>
