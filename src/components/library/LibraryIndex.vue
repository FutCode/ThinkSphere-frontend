<!-- 图书馆页面 - 统一UI风格设计 -->
<template>
  <div>
    <NavMenu class="nav-menu" />
    <div class="library-container">
      <div class="library-header">
        <h1>图书馆</h1>
        <p>发现、收藏和管理您的数字图书</p>
      </div>

      <div class="library-content">
        <div class="library-sidebar">
          <h3>图书分类</h3>
          <ul class="category-list">
            <li
              v-for="c in categories"
              :key="c.cid"
              class="category-item"
              :class="{ active: activeCategoryCid === c.cid }"
              @click="selectCategory(c.cid)"
            >
              {{ c.label }}
            </li>
          </ul>
        </div>

        <div class="library-main">
          <div class="toolbar">
            <el-button 
              v-if="isAdmin" 
              type="primary" 
              size="default" 
              @click="openAddDialog"
            >
              <el-icon><Plus /></el-icon>
              添加图书
            </el-button>
            <el-input
              placeholder="搜索图书..."
              v-model="searchQuery"
              class="search-input"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>

          <div class="books-grid">
            <div class="book-item" v-for="book in filteredBooks" :key="book.id">
              <div class="book-cover">
                <img :src="book.cover" :alt="book.title" />
                <!-- 悬浮模糊遮罩（在图片之上、按钮之下） -->
                <div class="blur-overlay"></div>
                
                <!-- 管理员权限：显示查看详情和删除按钮 -->
                <template v-if="isAdmin">
                  <!-- 查看详情定位到图片高度的 1/3 处 -->
                  <div class="overlay-action pos-1of3">
                    <el-button type="primary" size="small" @click.stop="onViewDetail(book)">查看详情</el-button>
                  </div>
                  <!-- 删除此书定位到图片高度的 2/3 处 -->
                  <div class="overlay-action pos-2of3">
                    <el-button type="danger" size="small" @click.stop="onDeleteBook(book)">删除此书</el-button>
                  </div>
                </template>
                
                <!-- 普通用户/访客权限：只显示查看详情按钮，居中显示 -->
                <template v-else>
                  <div class="overlay-action pos-center">
                    <el-button type="primary" size="small" @click.stop="onViewDetail(book)">查看详情</el-button>
                  </div>
                </template>
              </div>
              <div class="book-info">
                <h4 class="book-title">{{ book.title }}</h4>
                <p class="book-author">{{ book.author }}</p>
                <el-tag size="small" type="info">{{ book.label }}</el-tag>
              </div>
            </div>
          </div>

          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pageSize"
              :total="totalBooks"
              layout="prev, pager, next, jumper"
              @current-change="handlePageChange"
            />
          </div>

          <!-- 添加图书弹窗 -->
          <el-dialog
            v-model="showAddDialog"
            title="添加图书"
            width="520px"
            :close-on-click-modal="false"
          >
            <el-form ref="addFormRef" :model="newBook" :rules="addRules" label-width="90px">
              <el-form-item label="书名" prop="title">
                <el-input v-model="newBook.title" placeholder="请输入书名" />
              </el-form-item>
              <el-form-item label="作者" prop="author">
                <el-input v-model="newBook.author" placeholder="请输入作者" />
              </el-form-item>
              <el-form-item label="分类" prop="cid">
                <el-select v-model="newBook.cid" placeholder="请选择分类" style="width: 100%">
                  <el-option
                    v-for="c in categories.filter(c=>c.cid!==0)"
                    :key="c.cid"
                    :label="c.label"
                    :value="c.cid"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="出版时间">
                <el-date-picker
                  v-model="newBook.date"
                  type="month"
                  placeholder="选择月份"
                  value-format="YYYY-MM"
                  style="width: 100%"
                />
              </el-form-item>
              <el-form-item label="封面地址">
                <el-input v-model="newBook.cover" placeholder="图片 URL" />
              </el-form-item>
              <el-form-item label="简介">
                <el-input v-model="newBook.abs" type="textarea" rows="3" placeholder="简要介绍" />
              </el-form-item>
            </el-form>
            <template #footer>
              <span class="dialog-footer">
                <el-button @click="onAddCancel" :disabled="submitting">取 消</el-button>
                <el-button type="primary" @click="onAddSubmit" :loading="submitting">保 存</el-button>
              </span>
            </template>
          </el-dialog>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'
import NavMenu from '../common/NavMenu.vue'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import { storage } from '@/store/store'

// 权限检查
const currentUsername = ref('')
const isAdmin = computed(() => {
  return currentUsername.value === 'admin'
})

// 获取当前用户信息
function getCurrentUser() {
  try {
    const username = storage.get('username')
    currentUsername.value = username || ''
  } catch (error) {
    console.log('获取用户信息失败:', error)
    currentUsername.value = ''
  }
}

// 基础状态
const categories = ref([
  { cid: 0, label: '全部' },
  { cid: 1, label: '文学' },
  { cid: 2, label: '流行' },
  { cid: 3, label: '文化' },
  { cid: 4, label: '生活' },
  { cid: 5, label: '经管' },
  { cid: 6, label: '科技' }
])
const activeCategoryCid = ref(0)
const searchQuery = ref('')
const books = ref([])
const currentPage = ref(1)
const pageSize = ref(8)

// 添加图书弹窗 & 表单
const showAddDialog = ref(false)
const addFormRef = ref()
const submitting = ref(false)
const newBook = ref({
  title: '',
  author: '',
  cid: null,
  date: '', // YYYY-MM（通过 value-format 输出）
  cover: '',
  abs: ''
})
const addRules = {
  title: [{ required: true, message: '请输入书名', trigger: 'blur' }],
  author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
  cid: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const cidLabelMap = {
  1: '文学',
  2: '流行',
  3: '文化',
  4: '生活',
  5: '经管',
  6: '科技'
}

// 从后端加载书籍列表
const loadBooks = async () => {
  try {
    const data = await request({ url: '/books', method: 'get' })
    const list = Array.isArray(data?.result) ? data.result : []
    books.value = list.map(b => ({
      ...b,
      cid: b.category?.id ?? 0,
      label: b.category?.name ?? '',
    }))
  } catch (err) {
    console.error('加载图书失败', err)
  }
}

// 计算属性（过滤 + 分页）
const filteredBooks = computed(() => {
  let base = books.value
  if (activeCategoryCid.value) {
    base = base.filter(b => String(b.cid) === String(activeCategoryCid.value))
  }
  if (searchQuery.value) {
    base = base.filter(book =>
      (book.title || '').includes(searchQuery.value) ||
      (book.author || '').includes(searchQuery.value) ||
      ((book.cid + '') || '').includes(searchQuery.value) ||
      (book.label || '').includes(searchQuery.value)
    )
  }
  const start = (currentPage.value - 1) * pageSize.value
  const end = currentPage.value * pageSize.value
  return base.slice(start, end)
})

const totalBooks = computed(() => {
  let base = books.value
  if (activeCategoryCid.value) {
    base = base.filter(b => String(b.cid) === String(activeCategoryCid.value))
  }
  if (searchQuery.value) {
    base = base.filter(book =>
      (book.title || '').includes(searchQuery.value) ||
      (book.author || '').includes(searchQuery.value) ||
      ((book.cid + '') || '').includes(searchQuery.value) ||
      (book.label || '').includes(searchQuery.value)
    )
  }
  return base.length
})

// 分页切换
const handlePageChange = (page) => {
  currentPage.value = page
}

onMounted(() => {
  getCurrentUser()
  loadBooks()
})

// 打开必应搜索当前书籍标题
const onViewDetail = (book) => {
  const keyword = book?.title || book?.abs || ''
  const q = encodeURIComponent(String(keyword))
  const url = `https://www.bing.com/search?q=${q}`
  const win = window.open(url, '_blank', 'noopener')
  if (win) {
    win.opener = null
  }
}

// 选择分类
const selectCategory = (cid) => {
  activeCategoryCid.value = cid
  currentPage.value = 1
}

// 搜索时重置到第一页
watch(searchQuery, () => {
  currentPage.value = 1
})

// 删除书籍（标准确认弹窗 + 刷新数据）
const onDeleteBook = async (book) => {
  if (!book?.id) {
    ElMessage.warning('无法删除：缺少图书ID')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认删除《${book.title || '这本书'}》吗？此操作不可撤销。`,
      '删除确认',
      {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        confirmButtonClass: 'el-button--danger'
      }
    )
  } catch {
    return // 用户取消
  }
  try {
    await request({ url: '/delete', method: 'post', data: { id: book.id } })
    // 刷新列表数据（以服务端为准）
    await loadBooks()
    // 如果当前页超出范围则回退一页
    const start = (currentPage.value - 1) * pageSize.value
    if (start >= totalBooks.value && currentPage.value > 1) {
      currentPage.value -= 1
      await nextTick()
    }
    ElMessage.success('删除成功')
  } catch (e) {
    console.error(e)
    ElMessage.error('删除失败，请稍后重试')
  }
}

// 打开添加弹窗
const openAddDialog = () => {
  showAddDialog.value = true
}

// 取消新增
const onAddCancel = () => {
  if (submitting.value) return
  showAddDialog.value = false
  resetAddForm()
}

// 提交新增
const onAddSubmit = () => {
  if (!addFormRef.value) return
  addFormRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      submitting.value = true
      const payload = { ...newBook.value }
      await request({ url: '/books', method: 'post', data: payload })
      ElMessage.success('新增成功')
      showAddDialog.value = false
      resetAddForm()
      await loadBooks()
    } catch (e) {
      console.error(e)
      ElMessage.error('新增失败，请稍后重试')
    } finally {
      submitting.value = false
    }
  })
}

const resetAddForm = () => {
  newBook.value = { title: '', author: '', cid: null, date: '', cover: '', abs: '' }
  addFormRef.value?.clearValidate?.()
}
</script>

<style scoped>
.nav-menu {
  position: fixed;   /* 固定定位 */
  top: 0;            /* 顶部对齐 */
  left: 0;
  right: 0;
  z-index: 1000;     /* 确保在最上层 */
}

.library-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  margin-top: 60px;  /* 内容下移，避免被导航栏遮挡 */
}

.library-header {
  text-align: center;
  margin-bottom: 30px;
}

.library-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.library-header p {
  color: #7f8c8d;
  font-size: 16px;
}

.library-content {
  display: flex;
  gap: 20px;
  min-height: 700px;
}

.library-sidebar {
  width: 200px;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.library-sidebar h3 {
  margin-bottom: 15px;
  color: #2c3e50;
  font-size: 16px;
}

.category-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-item {
  padding: 12px 15px;
  cursor: pointer;
  border-radius: 6px;
  margin-bottom: 5px;
  transition: background-color 0.3s;
}

.category-item:hover {
  background-color: #e9ecef;
}

.category-item.active {
  background-color: #66ccff;
  color: white;
}

.library-main {
  flex: 1;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.search-input {
  width: 300px;
}

.books-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr); /* 默认小屏两列 */
  gap: 25px;
  margin-bottom: 30px;
}

@media (min-width: 769px) {
  .books-grid {
    grid-template-columns: repeat(3, 1fr); /* 中屏三列 */
  }
}

@media (min-width: 1200px) {
  .books-grid {
    grid-template-columns: repeat(4, 1fr); /* 大屏四列 */
  }
}

.book-item {
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  overflow: hidden;
  transition: box-shadow 0.3s;
  cursor: pointer;
}

.book-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.book-cover {
  position: relative;
  width: 100%;
  /* 使用等比宽高，随列宽变化填充屏幕 */
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: #f5f5f5;
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.book-item:hover .book-cover img {
  transform: scale(1.05);
}

/* 悬浮时的模糊遮罩层 */
.blur-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.2); /* 轻微加暗，提升对比 */
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  opacity: 0;
  transition: opacity 0.3s;
  z-index: 1; /* 在图片之上 */
  pointer-events: none; /* 不拦截点击，按钮仍可点击 */
}

.book-item:hover .blur-overlay {
  opacity: 1;
}

/* 单独定位两个按钮：1/3 与 2/3 位置 */
.overlay-action {
  position: absolute;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0;
  transition: opacity 0.3s;
  z-index: 2; /* 在模糊遮罩之上 */
}

.overlay-action.pos-1of3 { top: 33.333%; }
.overlay-action.pos-2of3 { top: 66.666%; }
.overlay-action.pos-center { top: 50%; }

.book-item:hover .overlay-action {
  opacity: 1;
}

/* 按钮宽度跟随容器，容器为最大按钮宽度，从而对齐边缘 */
.overlay-actions .el-button {
  width: 100%;
}

.book-info {
  padding: 20px;
}

.book-title {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-author {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
}

.book-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.book-date {
  color: #999;
  font-size: 12px;
}

.book-description {
  margin: 0;
  color: #666;
  font-size: 13px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}
</style>

