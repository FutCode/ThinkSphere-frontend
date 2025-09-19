<template>
  <div>
    <NavMenu class="nav-menu"></NavMenu>
    <div class="admin-container">
      <div class="admin-header">
        <h1>管理中心</h1>
        <p>系统管理和用户设置</p>
      </div>
      <div class="admin-content">
      <el-menu
        class="el-menu-vertical-demo"
        :default-active="menuList[0]?.id + ''"
        background-color="#f8f9fa"
        text-color="#222"
        active-text-color="#66ccff"
        style="width: 220px; border-radius: 8px;"
        @select="handleMenuSelect"
      >
        <template v-for="item in menuList">
          <el-sub-menu v-if="item.children && item.children.length" :index="item.id + ''" :key="'submenu-' + item.id">
            <template #title>
              <el-icon v-if="item.iconCls && iconMap[item.iconCls]">
                <component :is="iconMap[item.iconCls]" />
              </el-icon>
              <span>{{ item.nameZh }}</span>
            </template>
            <el-menu-item v-for="child in item.children" :index="child.id + ''" :key="'item-' + child.id">
              <el-icon v-if="child.iconCls && iconMap[child.iconCls]">
                <component :is="iconMap[child.iconCls]" />
              </el-icon>
              <span>{{ child.nameZh }}</span>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="item.id + ''" :key="'item-' + item.id">
            <el-icon v-if="item.iconCls && iconMap[item.iconCls]">
              <component :is="iconMap[item.iconCls]" />
            </el-icon>
            <span>{{ item.nameZh }}</span>
          </el-menu-item>
        </template>
      </el-menu>
      <div class="content">
      <router-view></router-view>
    </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavMenu from '../common/NavMenu.vue'
import { 
  User, 
  Setting, 
  DataAnalysis, 
  Document, 
  Key, 
  Reading, 
  View, 
  Plus, 
  HomeFilled, 
  Tickets, 
  Tools, 
  Menu as IconMenu 
} from '@element-plus/icons-vue'
import service from '@/utils/request'

const iconMap = {
  'el-icon-user': User,
  'el-icon-setting': Setting,
  'el-icon-data-analysis': DataAnalysis,
  'el-icon-document': Document,
  'el-icon-key': Key,
  'el-icon-reading': Reading,
  'el-icon-view': View,
  'el-icon-plus': Plus,
  'el-icon-s-home': HomeFilled,
  'el-icon-tickets': Tickets,
  'el-icon-s-tools': Tools,
  'el-icon-menu': IconMenu
}

const menuList = ref([])

const router = useRouter()

function findPathById(id, list) {
  for (const item of list) {
    if (item.id === Number(id)) return item.path
    if (item.children && item.children.length) {
      const childPath = findPathById(id, item.children)
      if (childPath) return childPath
    }
  }
  return null
}

function handleMenuSelect(index) {
  const path = findPathById(index, menuList.value)
  if (path) router.push(path)
}

onMounted(() => {
  service.get('/menu').then(resp => {
    if (resp.code === 200) {
      menuList.value = resp.result
    }
  })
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
  min-width: 0;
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
  min-width: 0; /* 防止内容溢出 */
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

/* 让 .content 撑满剩余宽度 */
.content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
</style>