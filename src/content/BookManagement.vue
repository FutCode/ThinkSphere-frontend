<template>
  <el-card>
    <!-- 搜索栏 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="8">
        <el-input v-model="keywords" placeholder="搜索图书..." clearable @input="searchBooks" />
      </el-col>
      <el-col :span="8">
        <el-select v-model="selectedCategory" placeholder="按分类筛选" @change="filterByCategory" clearable>
          <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
        </el-select>
      </el-col>
      <el-col :span="8">
        <el-button type="primary" @click="openDialog()">添加图书</el-button>
      </el-col>
    </el-row>

    <!-- 图书列表 -->
    <el-table :data="books" style="width: 100%">
      <el-table-column prop="cover" label="封面" width="100">
        <template #default="{ row }">
          <el-image :src="row.cover" style="width:60px;height:80px;" fit="cover" />
        </template>
      </el-table-column>
      <el-table-column prop="title" label="书名" />
      <el-table-column prop="author" label="作者" />
      <el-table-column prop="press" label="出版社" />
      <el-table-column prop="date" label="出版日期" />
      <el-table-column prop="category.name" label="分类" />
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteBook(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 编辑/添加弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editBook.id ? '编辑图书' : '添加图书'">
      <el-form :model="editBook" label-width="80px">
        <el-form-item label="书名">
          <el-input v-model="editBook.title" />
        </el-form-item>
        <el-form-item label="作者">
          <el-input v-model="editBook.author" />
        </el-form-item>
        <el-form-item label="出版社">
          <el-input v-model="editBook.press" />
        </el-form-item>
        <el-form-item label="出版日期">
          <el-date-picker
            v-model="editBook.date"
            type="date"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            placeholder="选择出版日期"
            :editable="true"
            :clearable="true"
            :shortcuts="dateShortcuts"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="editBook.categoryId" placeholder="请选择分类">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="简介">
          <el-input type="textarea" v-model="editBook.abs" />
        </el-form-item>
        <el-form-item label="封面链接">
          <el-input v-model="editBook.cover" placeholder="请输入封面图片链接或上传图片" />
        </el-form-item>
        <el-form-item label="封面上传">
          <el-upload
            class="cover-uploader"
            action="/api/covers"
            :show-file-list="false"
            :on-success="handleCoverSuccess"
            :before-upload="beforeUpload"
          >
            <img v-if="editBook.cover" :src="editBook.cover" class="cover" />
            <el-button v-else type="primary">上传封面</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveBook">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const books = ref([])
const categories = ref([])
const keywords = ref('')
const selectedCategory = ref(null)
const dialogVisible = ref(false)
const editBook = reactive({
  id: null,
  title: '',
  author: '',
  press: '',
  date: '',
  abs: '',
  cover: '',
  categoryId: null
})

// 日期选择器快捷选项：只选年月或选完整日期
const dateShortcuts = [
//   {
//     text: '只选年月',
//     value: () => {
//       const now = new Date()
//       // 只选到年月，日设为01
//       return new Date(now.getFullYear(), now.getMonth(), 1)
//     }
//   },
  {
    text: '今天',
    value: () => new Date()
  }
]

// 获取图书列表
const fetchBooks = async () => {
  const res = await request.get('/books')
  if (res.code === 200) books.value = res.result
}

// 获取分类列表
const fetchCategories = async () => {
  // 假设分类接口为 /categories
  const res = await request.get('/categories')
  if (res.code === 200) categories.value = res.result
}

// 搜索
const searchBooks = async () => {
  const res = await request.get('/search', { params: { keywords: keywords.value } })
  if (res.code === 200) books.value = res.result
}

// 分类筛选
const filterByCategory = async () => {
  if (!selectedCategory.value) {
    fetchBooks()
  } else {
    const res = await request.get(`/categories/${selectedCategory.value}/books`)
    if (res.code === 200) books.value = res.result
  }
}

// 打开弹窗
const openDialog = (book = null) => {
  dialogVisible.value = true
  if (book) {
    Object.assign(editBook, {
      id: book.id,
      title: book.title,
      author: book.author,
      press: book.press,
      date: book.date,
      abs: book.abs,
      cover: book.cover,
      categoryId: book.category?.id || null
    })
  } else {
    Object.assign(editBook, {
      id: null,
      title: '',
      author: '',
      press: '',
      date: '',
      abs: '',
      cover: '',
      categoryId: null
    })
  }
}

// 保存（新增/编辑）
const saveBook = async () => {
  const payload = { ...editBook }
  if (payload.id) {
    // 编辑
    await request.post('/admin/content/books', payload)
  } else {
    // 新增
    await request.post('/admin/content/books', payload)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  fetchBooks()
}

// 删除
const deleteBook = async (book) => {
  await request.post('/admin/content/books/delete', { id: book.id })
  ElMessage.success('删除成功')
  fetchBooks()
}

// 封面上传
const handleCoverSuccess = (res) => {
  // 如果接口直接返回链接字符串
  editBook.cover = typeof res === 'string' ? res : (res.url || '')
}
const beforeUpload = (file) => {
  // 可加类型/大小校验
  return true
}

onMounted(() => {
  fetchBooks()
  fetchCategories()
})
</script>

<style scoped>
.cover-uploader .cover {
  width: 60px;
  height: 80px;
  display: block;
  margin-bottom: 10px;
}
</style>