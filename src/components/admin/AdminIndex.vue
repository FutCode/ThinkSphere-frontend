<template>
  <el-container id="admin-body">
    <!--<el-row style="height: 100%;">-->
    <el-container>
      <el-aside style="height: 112%;margin-top: -80px;width: 250px">
        <AdminMenu></AdminMenu>
        </el-aside>
        </el-container>
        </el-container>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import AdminMenu from './AdminMenu.vue'

  const dialogVisible = ref(false)

  onMounted(() => {
    // this.$router.replace('/admin/dashboard')
  })
</script>

<style scoped>
  #admin-body {
  height: 95vh;
}
</style>

