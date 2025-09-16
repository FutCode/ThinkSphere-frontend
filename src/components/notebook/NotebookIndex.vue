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
            <li class="category-item active">全部笔记</li>
            <li class="category-item">工作笔记</li>
            <li class="category-item">学习笔记</li>
            <li class="category-item">个人想法</li>
            <li class="category-item">项目记录</li>
          </ul>
        </div>
        
        <div class="notebook-main">
          <div class="toolbar">
            <el-button type="primary" size="default">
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
            <div class="note-item" v-for="note in filteredNotes" :key="note.id">
              <div class="note-header">
                <h4 class="note-title">{{ note.title }}</h4>
                <span class="note-date">{{ note.date }}</span>
              </div>
              <div class="note-content">
                {{ note.content }}
              </div>
              <div class="note-tags">
                <el-tag v-for="tag in note.tags" :key="tag" size="small">{{ tag }}</el-tag>
              </div>
            </div>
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
const notes = ref([
  {
    id: 1,
    title: '项目会议记录',
    content: '今天讨论了项目的整体架构和技术选型...',
    date: '2024-01-15',
    tags: ['工作', '会议']
  },
  {
    id: 2,
    title: 'Vue 3 学习笔记',
    content: 'Vue 3 的 Composition API 提供了更好的逻辑复用...',
    date: '2024-01-14',
    tags: ['学习', 'Vue']
  },
  {
    id: 3,
    title: '读书心得',
    content: '最近读了《代码整洁之道》，对编程有了新的认识...',
    date: '2024-01-13',
    tags: ['读书', '个人']
  },
  {
    id: 4,
    title: 'React Hooks 总结',
    content: 'React Hooks 让函数组件拥有了状态管理能力，useState、useEffect等...',
    date: '2024-01-12',
    tags: ['学习', 'React']
  },
  {
    id: 5,
    title: '数据库设计思考',
    content: '在设计数据库时需要考虑范式化、性能优化、索引策略等多个方面...',
    date: '2024-01-11',
    tags: ['工作', '数据库']
  },
  {
    id: 6,
    title: '旅行计划',
    content: '计划下个月去日本旅行，需要准备签证、订酒店、制定行程...',
    date: '2024-01-10',
    tags: ['个人', '旅行']
  }
])

// 计算属性
const filteredNotes = computed(() => {
  if (!searchQuery.value) {
    return notes.value
  }
  return notes.value.filter(note =>
    note.title.includes(searchQuery.value) ||
    note.content.includes(searchQuery.value)
  )
})
</script>

<style scoped>
.nav-menu {
  position: fixed;   /* 固定定位 */
  top: 0;            /* 顶部对齐 */
  left: 0;
  right: 0;
  z-index: 1000;     /* 确保在最上层 */
}

.notebook-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  margin-top: 60px;  /* 内容下移，避免被导航栏遮挡 */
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

.search-input {
  width: 300px;
}

.notes-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 25px;
}

.note-item {
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 25px;
  transition: box-shadow 0.3s;
  cursor: pointer;
}

.note-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.note-title {
  margin: 0;
  color: #2c3e50;
  font-size: 18px;
}

.note-date {
  color: #7f8c8d;
  font-size: 14px;
}

.note-content {
  color: #555;
  line-height: 1.6;
  margin-bottom: 15px;
}

.note-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>