<template>
  <div>
    <NavMenu class="nav-menu" />
    <div class="page-container">
      <div class="page-header">
        <h1>添加图书</h1>
        <p>在此页面添加新的图书信息</p>
      </div>
      <div class="form-wrapper">
  <el-form label-width="90px" class="book-form">
          <el-form-item label="书名">
            <el-input v-model="form.title" placeholder="请输入书名" />
          </el-form-item>
          <el-form-item label="作者">
            <el-input v-model="form.author" placeholder="请输入作者" />
          </el-form-item>
          <el-form-item label="分类">
            <el-select v-model="form.cid" placeholder="请选择分类" style="width: 100%">
              <el-option v-for="c in categories" :key="c.cid" :label="c.label" :value="c.cid" />
            </el-select>
          </el-form-item>
          <el-form-item label="出版日期">
            <el-date-picker v-model="form.date" type="month" placeholder="选择月份" style="width: 100%" />
          </el-form-item>
          <el-form-item label="封面URL">
            <el-input v-model="form.cover" placeholder="请输入封面图片地址" />
          </el-form-item>
          <el-form-item label="简介">
            <el-input type="textarea" v-model="form.abs" :rows="4" placeholder="请输入简介" />
          </el-form-item>
          <div class="actions">
            <el-button type="primary" :loading="submitting" @click="onSubmit">保存</el-button>
            <el-button @click="goBack">返回</el-button>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import NavMenu from '../common/NavMenu.vue'

const categories = ref([
  { label: '文学', cid: 1 },
  { label: '流行', cid: 2 },
  { label: '文化', cid: 3 },
  { label: '生活', cid: 4 },
  { label: '经管', cid: 5 },
  { label: '科技', cid: 6 }
])

const form = ref({
  title: '',
  author: '',
  cid: undefined,
  date: '',
  cover: '',
  abs: ''
})

const goBack = () => {
  window.history.back()
}

const submitting = ref(false)

// 简单必填校验
const validate = () => {
  if (!form.value.title?.trim()) return '请输入书名'
  if (!form.value.author?.trim()) return '请输入作者'
  if (!form.value.cid) return '请选择分类'
  // date 可选，如必选可打开
  return ''
}

// 格式化日期为 yyyy-MM
const formatMonth = (d) => {
  if (!d) return ''
  try {
    const date = new Date(d)
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    return `${y}-${m}`
  } catch {
    return String(d)
  }
}

const onSubmit = async () => {
  const msg = validate()
  if (msg) {
    ElMessage.warning(msg)
    return
  }
  submitting.value = true
  try {
    const payload = {
      title: form.value.title,
      author: form.value.author,
      cid: form.value.cid,
      date: formatMonth(form.value.date),
      cover: form.value.cover,
      abs: form.value.abs
    }
    await request({ url: '/books', method: 'post', data: payload })
    ElMessage.success('保存成功')
    // 跳回图书馆列表
    window.location.href = '/library'
  } catch (err) {
    console.error(err)
    ElMessage.error('保存失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.nav-menu {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}
.page-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  margin-top: 60px;
}
.page-header {
  text-align: center;
  margin-bottom: 24px;
}
.form-wrapper {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
}
.actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}
</style>
