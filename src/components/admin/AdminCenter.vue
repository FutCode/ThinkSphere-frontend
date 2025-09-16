<template>
  <div>
    <NavMenu class="nav-menu"></NavMenu>
    <div class="admin-container">
      <div class="admin-header">
        <h1>管理中心</h1>
        <p>系统管理和用户设置</p>
      </div>
      
      <div class="admin-content">
        <div class="admin-sidebar">
          <h3>管理功能</h3>
          <ul class="menu-list">
            <li class="menu-item active">
              <el-icon><User /></el-icon>
              用户管理
            </li>
            <li class="menu-item">
              <el-icon><Setting /></el-icon>
              系统设置
            </li>
            <li class="menu-item">
              <el-icon><DataAnalysis /></el-icon>
              数据统计
            </li>
            <li class="menu-item">
              <el-icon><Document /></el-icon>
              内容管理
            </li>
            <li class="menu-item">
              <el-icon><Key /></el-icon>
              权限管理
            </li>
          </ul>
        </div>
        
        <div class="admin-main">
          <div class="stats-cards">
            <div class="stat-card">
              <div class="stat-icon">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <h3>用户总数</h3>
                <p class="stat-number">1,234</p>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-info">
                <h3>笔记总数</h3>
                <p class="stat-number">5,678</p>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon">
                <el-icon><Reading /></el-icon>
              </div>
              <div class="stat-info">
                <h3>图书数量</h3>
                <p class="stat-number">890</p>
              </div>
            </div>
            
            <div class="stat-card">
              <div class="stat-icon">
                <el-icon><View /></el-icon>
              </div>
              <div class="stat-info">
                <h3>今日访问</h3>
                <p class="stat-number">456</p>
              </div>
            </div>
          </div>
          
          <div class="admin-panel">
            <div class="panel-header">
              <h3>用户管理</h3>
              <el-button type="primary" size="default">
                <el-icon><Plus /></el-icon>
                添加用户
              </el-button>
            </div>
            
            <div class="user-table">
              <el-table :data="users" style="width: 100%">
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column prop="username" label="用户名" width="120" />
                <el-table-column prop="email" label="邮箱" width="200" />
                <el-table-column prop="role" label="角色" width="100" />
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.status === '活跃' ? 'success' : 'info'">
                      {{ row.status }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="lastLogin" label="最后登录" width="150" />
                <el-table-column label="操作" width="200">
                  <template #default="{ row }">
                    <el-button type="primary" size="small">编辑</el-button>
                    <el-button type="danger" size="small">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import NavMenu from '../common/NavMenu.vue'
import { 
  User, 
  Setting, 
  DataAnalysis, 
  Document, 
  Key, 
  Reading, 
  View, 
  Plus 
} from '@element-plus/icons-vue'

// 用户数据
const users = ref([
  {
    id: 1,
    username: 'admin',
    email: 'admin@example.com',
    role: '管理员',
    status: '活跃',
    lastLogin: '2024-01-15 10:30'
  },
  {
    id: 2,
    username: 'user1',
    email: 'user1@example.com',
    role: '普通用户',
    status: '活跃',
    lastLogin: '2024-01-14 16:45'
  },
  {
    id: 3,
    username: 'user2',
    email: 'user2@example.com',
    role: '普通用户',
    status: '离线',
    lastLogin: '2024-01-10 09:15'
  }
])
</script>

<style scoped>
.nav-menu {
  position: fixed;   /* 固定定位 */
  top: 0;            /* 顶部对齐 */
  left: 0;
  right: 0;
  z-index: 1000;     /* 确保在最上层 */
}

.admin-container {
  padding: 20px;
  max-width: 1208px;
  margin: 0 auto;
  margin-top: 60px;  /* 内容下移，避免被导航栏遮挡 */
}

.admin-header {
  text-align: center;
  margin-bottom: 30px;
}

.admin-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.admin-header p {
  color: #7f8c8d;
  font-size: 16px;
}

.admin-content {
  display: flex;
  gap: 20px;
  min-height: 700px;
}

.admin-sidebar {
  width: 220px;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.admin-sidebar h3 {
  margin-bottom: 15px;
  color: #2c3e50;
  font-size: 16px;
}

.menu-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  cursor: pointer;
  border-radius: 6px;
  margin-bottom: 5px;
  transition: background-color 0.3s;
  gap: 10px;
}

.menu-item:hover {
  background-color: #e9ecef;
}

.menu-item.active {
  background-color: #66ccff;
  color: white;
}

.admin-main {
  flex: 1;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  transition: box-shadow 0.3s;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 50px;
  height: 50px;
  background: #66ccff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
}

.stat-info h3 {
  margin: 0 0 5px 0;
  color: #7f8c8d;
  font-size: 14px;
}

.stat-number {
  margin: 0;
  color: #2c3e50;
  font-size: 24px;
  font-weight: bold;
}

.admin-panel {
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.panel-header h3 {
  margin: 0;
  color: #2c3e50;
}

.user-table {
  width: 100%;
}
</style>