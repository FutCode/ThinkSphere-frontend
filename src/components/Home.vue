<template>
  <div>
    <NavMenu class="nav-menu"></NavMenu>
    <div class="content">
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup>
  import NavMenu from './common/NavMenu.vue';
</script>

<style scoped>
.nav-menu {
  position: fixed;   /* 固定定位 */
  top: 0;            /* 顶部对齐 */
  left: 0;
  right: 0;
  z-index: 1000;     /* 确保在最上层 */
}

.content {
  margin-top: 60px;  /* 内容下移，避免被导航栏遮挡 */
}
</style>
