<template>
  <div style="margin-bottom: 30px;display: flex;justify-content: center;align-items: center">
    <el-input
      @keyup.enter="searchClick"
      placeholder="通过书名或作者搜索..."
      prefix-icon="Search"
      size="small"
      style="width: 400px;margin-right: 10px"
      v-model="keywords">
    </el-input>
    <el-button size="small" type="primary" :icon="Search" @click="searchClick">搜索</el-button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'

const keywords = ref('')
const books = ref([])
const cardLoading = ref([])

const emit = defineEmits(['onSearch'])

const searchClick = () => {
  emit('onSearch')
}
</script>

<style scoped>

</style>
<style scoped>

</style>
