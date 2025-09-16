<!-- 这里我们使用了 Element 提供的 Container 布局容器 -->
<!-- 把整个页面分为了侧边栏和主要区域两个部分 -->
<!-- 详细了解请参考 -->
<!-- https://element-plus.org/zh-CN/component/container.html -->
<template>
    <div class="content">
  <el-container>
    <el-aside style="width: 200px; margin-top: 20px">
      <switch></switch>
      <SideMenu></SideMenu>
    </el-aside>
    <el-main>
      <books class="books-area"></books>
    </el-main>
  </el-container>
  </div>
</template>

<script setup>
import SideMenu from './SideMenu.vue';
import Books from './Books.vue';
</script>

<style scoped>
.books-area {
    width: 990px;
    margin-left: auto;
    margin-right: auto;
  }
</style>

