<template>
  <div>
    <NavMenu class="nav-menu"></NavMenu>
    <div class="notebook-container">
      <div class="notebook-header">
        <h1>我的笔记本</h1>
        <p>管理和组织您的个人笔记</p>
      </div>
      
      <div class="notebook-content">
        <div class="notebook-sidebar">
          <h3>笔记分类</h3>
          <ul class="category-list">
            <li
              v-for="cat in categories"
              :key="cat"
              class="category-item"
              :class="{ active: activeCategory === cat }"
              @click="activeCategory = cat"
            >
              {{ cat }}
            </li>
          </ul>
        </div>
        
        <div class="notebook-main">
          <div class="toolbar" :class="{ 'no-admin': !isAdmin }">
            <el-button 
              v-if="isAdmin" 
              type="primary" 
              size="default" 
              @click="openCreateDialog"
            >
              <el-icon><Plus /></el-icon>
              新建笔记
            </el-button>
            <el-input
              placeholder="搜索笔记..."
              v-model="searchQuery"
              class="search-input"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
          
          <div class="notes-list">
            <div class="note-item" v-for="article in filteredArticles" :key="article.id" @click="viewArticle(article)">
              <div class="note-header">
                <h4 class="note-title">{{ article.articleTitle }}</h4>
                <span class="note-date">{{ formatDisplayDate(article.articleDate) }}</span>
              </div>
              <div class="note-content" v-html="getPreviewContent(article.articleContentHtml)">
              </div>
              <div class="note-actions" v-if="isAdmin">
                <el-button size="small" type="primary" @click.stop="editArticle(article)">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
                <el-button size="small" type="danger" @click.stop="deleteArticle(article.id)">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </div>
            </div>
          </div>
          
          <!-- 分页 -->
          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pageSize"
              :total="totalArticles"
              background
              layout="prev, pager, next, jumper, total"
              @current-change="loadArticles"
            />
          </div>

          <!-- 新建/编辑笔记对话框 -->
          <el-dialog 
            v-model="dialogVisible" 
            :title="isEdit ? '编辑笔记' : '新建笔记'" 
            width="90%" 
            top="5vh"
            @close="resetForm"
          >
            <el-form :model="articleForm" :rules="rules" ref="formRef" label-width="70px">
              <el-form-item label="标题" prop="articleTitle">
                <el-input v-model="articleForm.articleTitle" placeholder="请输入文章标题" maxlength="100" show-word-limit />
              </el-form-item>
              <el-form-item label="内容" prop="articleContentMd">
                <MdEditor 
                  v-model="articleForm.articleContentMd" 
                  :height="400"
                  language="zh-CN"
                  preview-theme="github"
                  code-theme="atom"
                />
              </el-form-item>
            </el-form>
            <template #footer>
              <div class="dialog-footer">
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" :loading="submitting" @click="saveArticle">
                  {{ isEdit ? '更新' : '保存' }}
                </el-button>
              </div>
            </template>
          </el-dialog>

          <!-- 查看笔记对话框 -->
          <el-dialog v-model="viewDialogVisible" :title="viewingArticle?.articleTitle" width="80%" top="5vh">
            <div class="article-meta">
              <span class="article-date">{{ formatDisplayDate(viewingArticle?.articleDate) }}</span>
            </div>
            <div class="article-content" v-html="viewingArticle?.articleContentHtml"></div>
            <template #footer>
              <div class="dialog-footer">
                <el-button @click="viewDialogVisible = false">关闭</el-button>
                <el-button v-if="isAdmin" type="primary" @click="editArticle(viewingArticle)">编辑</el-button>
              </div>
            </template>
          </el-dialog>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import NavMenu from '../common/NavMenu.vue'
import service from '@/utils/request'
import { MdEditor } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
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

// 响应式数据
const searchQuery = ref('')
const categories = ref(['全部笔记', '工作笔记', '学习笔记', '个人想法', '项目记录'])
const activeCategory = ref('全部笔记')

const articles = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const totalArticles = ref(0)

// 对话框相关
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()
const viewingArticle = ref(null)

const articleForm = ref({
  id: null,
  articleTitle: '',
  articleContentMd: '',
  articleContentHtml: '',
  articleAbstract: '',
  articleCover: '',
  articleDate: null
})

const rules = {
  articleTitle: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
  articleContentMd: [{ required: true, message: '请输入文章内容', trigger: 'blur' }]
}

// 计算属性
const filteredArticles = computed(() => {
  let list = articles.value
  
  // 根据搜索关键词过滤
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.trim().toLowerCase()
    list = list.filter(article =>
      article.articleTitle.toLowerCase().includes(query) ||
      (article.articleContentMd && article.articleContentMd.toLowerCase().includes(query))
    )
  }
  
  return list
})

// 方法
function formatDisplayDate(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

function getPreviewContent(htmlContent) {
  if (!htmlContent) return ''
  // 移除HTML标签并截取前100个字符作为预览
  const textContent = htmlContent.replace(/<[^>]*>/g, '')
  return textContent.length > 100 ? textContent.substring(0, 100) + '...' : textContent
}

async function loadArticles(page = 1) {
  try {
    currentPage.value = page
    const response = await service.get(`/article/${pageSize.value}/${page}`)
    
    if (response && response.code === 200) {
      articles.value = response.result.content || []
      totalArticles.value = response.result.totalElements || 0
    } else {
      articles.value = []
      totalArticles.value = 0
    }
  } catch (error) {
    console.error('加载文章失败:', error)
    ElMessage.error('加载文章失败')
    articles.value = []
    totalArticles.value = 0
  }
}

function openCreateDialog() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

function editArticle(article) {
  isEdit.value = true
  articleForm.value = {
    id: article.id,
    articleTitle: article.articleTitle,
    articleContentMd: article.articleContentMd || '',
    articleContentHtml: article.articleContentHtml || '',
    articleAbstract: article.articleAbstract || '',
    articleCover: article.articleCover || '',
    articleDate: article.articleDate
  }
  viewDialogVisible.value = false
  dialogVisible.value = true
}

function viewArticle(article) {
  viewingArticle.value = article
  viewDialogVisible.value = true
}

function resetForm() {
  articleForm.value = {
    id: null,
    articleTitle: '',
    articleContentMd: '',
    articleContentHtml: '',
    articleAbstract: '',
    articleCover: '',
    articleDate: null
  }
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

async function saveArticle() {
  if (!formRef.value) return
  
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  
  submitting.value = true
  
  try {
    // 准备提交的数据
    const submitData = {
      id: isEdit.value ? articleForm.value.id : null,
      articleTitle: articleForm.value.articleTitle,
      articleContentMd: articleForm.value.articleContentMd,
      articleContentHtml: '', // 后端可能会处理 Markdown 转 HTML
      articleAbstract: articleForm.value.articleContentMd.substring(0, 200), // 自动生成摘要
      articleCover: articleForm.value.articleCover || '',
      articleDate: isEdit.value ? articleForm.value.articleDate : Date.now()
    }
    
    const response = await service.post('/admin/content/article', submitData)
    
    if (response && response.code === 200) {
      ElMessage.success(response.message || (isEdit.value ? '更新成功' : '保存成功'))
      dialogVisible.value = false
      resetForm()
      loadArticles(currentPage.value) // 刷新列表
    } else {
      ElMessage.error(response?.message || '保存失败')
    }
  } catch (error) {
    console.error('保存文章失败:', error)
    ElMessage.error('保存失败：网络或服务器错误')
  } finally {
    submitting.value = false
  }
}

async function deleteArticle(articleId) {
  try {
    await ElMessageBox.confirm('确定要删除这篇文章吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await service.delete(`/admin/content/article/${articleId}`)
    
    if (response && response.code === 200) {
      ElMessage.success(response.message || '删除成功')
      loadArticles(currentPage.value) // 刷新列表
    } else {
      ElMessage.error(response?.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除文章失败:', error)
      ElMessage.error('删除失败：网络或服务器错误')
    }
  }
}

// 生命周期
onMounted(() => {
  getCurrentUser()
  loadArticles()
})
</script>

<style scoped>
.nav-menu {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.notebook-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  margin-top: 60px;
}

.notebook-header {
  text-align: center;
  margin-bottom: 30px;
}

.notebook-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.notebook-header p {
  color: #7f8c8d;
  font-size: 16px;
}

.notebook-content {
  display: flex;
  gap: 20px;
  min-height: 600px;
}

.notebook-sidebar {
  width: 200px;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  height: fit-content;
}

.notebook-sidebar h3 {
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
  padding: 10px 15px;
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

.notebook-main {
  flex: 1;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

/* 当没有新建按钮时，让搜索框靠右显示 */
.toolbar.no-admin {
  justify-content: flex-end;
}

.search-input {
  width: 300px;
}

.notes-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 25px;
  margin-bottom: 20px;
}

.note-item {
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 25px;
  transition: box-shadow 0.3s, transform 0.2s;
  cursor: pointer;
  position: relative;
}

.note-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.note-title {
  margin: 0;
  color: #2c3e50;
  font-size: 18px;
  font-weight: 600;
  flex: 1;
  margin-right: 10px;
}

.note-date {
  color: #7f8c8d;
  font-size: 12px;
  white-space: nowrap;
}

.note-content {
  color: #555;
  line-height: 1.6;
  margin-bottom: 15px;
  min-height: 60px;
}

.note-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  opacity: 0;
  transition: opacity 0.3s;
}

.note-item:hover .note-actions {
  opacity: 1;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 对话框表单样式优化 */
:deep(.el-dialog__body) {
  padding: 20px 24px;
}

:deep(.el-form-item__label) {
  padding-right: 12px !important;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

:deep(.el-form-item__label::before) {
  margin-right: 4px;
}

.article-meta {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e1e8ed;
}

.article-date {
  color: #7f8c8d;
  font-size: 14px;
}

.article-content {
  line-height: 1.8;
  font-size: 16px;
}

.article-content :deep(h1),
.article-content :deep(h2),
.article-content :deep(h3),
.article-content :deep(h4),
.article-content :deep(h5),
.article-content :deep(h6) {
  margin: 20px 0 15px 0;
  color: #2c3e50;
}

.article-content :deep(p) {
  margin: 15px 0;
  line-height: 1.8;
}

.article-content :deep(pre) {
  background-color: #f8f9fa;
  border-radius: 6px;
  padding: 15px;
  overflow-x: auto;
  margin: 15px 0;
}

.article-content :deep(code) {
  background-color: #f1f3f4;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', Courier, monospace;
}

.article-content :deep(blockquote) {
  border-left: 4px solid #66ccff;
  margin: 15px 0;
  padding-left: 15px;
  color: #666;
  font-style: italic;
}

.article-content :deep(ul),
.article-content :deep(ol) {
  margin: 15px 0;
  padding-left: 30px;
}

.article-content :deep(li) {
  margin: 8px 0;
}

/* Markdown 编辑器底部状态栏样式调整 */
:deep(.md-editor-footer) {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 16px;
}

:deep(.md-editor-footer-left),
:deep(.md-editor-footer-right) {
  display: flex;
  align-items: center;
}

:deep(.md-editor-footer-left > *),
:deep(.md-editor-footer-right > *) {
  display: flex;
  align-items: center;
  height: 100%;
}

:deep(.md-editor-status-size),
:deep(.md-editor-sync-scroll) {
  display: flex;
  align-items: center;
  line-height: 1;
  font-size: 12px;
}

@media (max-width: 768px) {
  .notebook-content {
    flex-direction: column;
  }
  
  .notebook-sidebar {
    width: 100%;
    order: 2;
  }
  
  .notebook-main {
    order: 1;
  }
  
  .toolbar {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
  
  .search-input {
    width: 100%;
  }
  
  .notes-list {
    grid-template-columns: 1fr;
  }
}
</style>