<!-- 图书馆页面 - 统一UI风格设计 -->
<template>
  <div>
    <NavMenu class="nav-menu"></NavMenu>
    <div class="library-container">
      <div class="library-header">
        <h1>图书馆</h1>
        <p>发现、收藏和管理您的数字图书</p>
      </div>
      
      <div class="library-content">
        <div class="library-sidebar">
          <h3>图书分类</h3>
          <ul class="category-list">
            <li class="category-item active">全部图书</li>
            <li class="category-item">编程技术</li>
            <li class="category-item">文学小说</li>
            <li class="category-item">历史传记</li>
            <li class="category-item">科学科普</li>
            <li class="category-item">经济管理</li>
            <li class="category-item">艺术设计</li>
          </ul>
        </div>
        
        <div class="library-main">
          <div class="toolbar">
            <el-button type="primary" size="default">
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
                <div class="book-overlay">
                  <el-button type="primary" size="small">查看详情</el-button>
                </div>
              </div>
              <div class="book-info">
                <h4 class="book-title">{{ book.title }}</h4>
                <p class="book-author">{{ book.author }}</p>
                <div class="book-meta">
                  <span class="book-date">{{ book.publishDate }}</span>
                  <el-tag size="small" :type="getTagType(book.category)">{{ book.category }}</el-tag>
                </div>
                <p class="book-description">{{ book.description }}</p>
              </div>
            </div>
          </div>
          
          <!-- 分页 -->
          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pageSize"
              :total="totalBooks"
              layout="prev, pager, next, jumper"
              @current-change="handlePageChange"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'
import NavMenu from '../common/NavMenu.vue'

// 响应式数据
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = ref(12)

// 模拟图书数据
const books = ref([
  {
    id: 1,
    title: 'Vue.js设计与实现',
    author: '霍春阳',
    publishDate: '2022-06',
    category: '编程技术',
    description: '深入解析Vue.js 3.0的设计思想与实现原理，帮助开发者构建高质量的前端应用。',
    cover: 'https://img9.doubanio.com/view/subject/s/public/s34269809.jpg'
  },
  {
    id: 2,
    title: '人类简史',
    author: '尤瓦尔·赫拉利',
    publishDate: '2017-02',
    category: '历史传记',
    description: '从石器时代到21世纪，讲述人类文明发展的宏大历史。',
    cover: 'https://img1.doubanio.com/view/subject/s/public/s27814883.jpg'
  },
  {
    id: 3,
    title: '深入理解计算机系统',
    author: 'Randal E. Bryant',
    publishDate: '2016-11',
    category: '编程技术',
    description: '计算机系统的经典教材，深入讲解计算机系统的各个层面。',
    cover: 'https://img1.doubanio.com/view/subject/s/public/s29195878.jpg'
  },
  {
    id: 4,
    title: '三体',
    author: '刘慈欣',
    publishDate: '2019-01',
    category: '文学小说',
    description: '中国科幻文学的里程碑之作，获得雨果奖的经典科幻小说。',
    cover: 'https://img2.doubanio.com/view/subject/s/public/s2768378.jpg'
  },
  {
    id: 5,
    title: '原则',
    author: '瑞·达利欧',
    publishDate: '2018-01',
    category: '经济管理',
    description: '桥水基金创始人分享的人生和工作原则，助你建立属于自己的原则体系。',
    cover: 'https://img1.doubanio.com/view/subject/s/public/s29643861.jpg'
  },
  {
    id: 6,
    title: '设计心理学',
    author: '唐纳德·诺曼',
    publishDate: '2015-05',
    category: '艺术设计',
    description: '设计领域的经典之作，深入探讨用户体验设计的心理学原理。',
    cover: 'https://img1.doubanio.com/view/subject/s/public/s4669468.jpg'
  }
])

// 计算属性
const filteredBooks = computed(() => {
  if (!searchQuery.value) {
    return books.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
  }
  const filtered = books.value.filter(book =>
    book.title.includes(searchQuery.value) ||
    book.author.includes(searchQuery.value) ||
    book.category.includes(searchQuery.value)
  )
  return filtered.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
})

const totalBooks = computed(() => {
  if (!searchQuery.value) {
    return books.value.length
  }
  return books.value.filter(book =>
    book.title.includes(searchQuery.value) ||
    book.author.includes(searchQuery.value) ||
    book.category.includes(searchQuery.value)
  ).length
})

// 方法
const handlePageChange = (page) => {
  currentPage.value = page
}

const getTagType = (category) => {
  const typeMap = {
    '编程技术': 'primary',
    '文学小说': 'success',
    '历史传记': 'warning',
    '科学科普': 'info',
    '经济管理': 'danger',
    '艺术设计': 'primary'
  }
  return typeMap[category] || 'info'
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
  grid-template-columns: repeat(2, 1fr);
  gap: 25px;
  margin-bottom: 30px;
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
  aspect-ratio: 16 / 9;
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

.book-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.book-item:hover .book-overlay {
  opacity: 1;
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

