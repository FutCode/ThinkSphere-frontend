<template>
  <el-row :gutter="20">
    <!-- 角色列表 -->
    <el-col :span="8">
      <el-card>
        <el-table :data="roles" style="width: 100%" @row-click="selectRole">
          <el-table-column prop="nameZh" label="角色名称" />
          <el-table-column prop="enabled" label="状态">
            <template #default="{ row }">
              <el-switch v-model="row.enabled" @change="updateRoleStatus(row)" />
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" @click="addRole">新增角色</el-button>
      </el-card>
    </el-col>

    <!-- 编辑区 -->
    <el-col :span="16">
      <el-card>
        <el-form :model="editRole" label-width="100px">
          <el-form-item label="角色英文名">
            <el-input v-model="editRole.name" />
          </el-form-item>
          <el-form-item label="角色中文名">
            <el-input v-model="editRole.nameZh" />
          </el-form-item>
          <el-form-item label="权限分配">
            <el-checkbox-group v-model="editRole.perms">
              <el-checkbox
                v-for="perm in perms"
                :key="perm.id"
                :label="perm.id"
              >{{ perm.desc_ }}</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label="菜单分配">
            <el-tree
              :data="menus"
              show-checkbox
              node-key="id"
              :default-checked-keys="checkedMenuIds"
              :props="menuProps"
              @check="handleMenuCheck"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="saveRole">保存</el-button>
            <el-button @click="resetEdit">取消</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </el-col>
  </el-row>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const roles = ref([])
const perms = ref([])
const menus = ref([])
const checkedMenuIds = ref([])
const editRole = reactive({
  id: null,
  name: '',
  nameZh: '',
  enabled: true,
  perms: [],
  menus: []
})
const menuProps = {
  children: 'children',
  label: 'nameZh'
}

// 获取角色、权限、菜单
const fetchRoles = async () => {
  const res = await request.get('/admin/role')
  if (res.code === 200) roles.value = res.result
}
const fetchPerms = async () => {
  const res = await request.get('/admin/role/perm')
  if (res.code === 200) perms.value = res.result
}
const fetchMenus = () => {
  // 角色接口已包含菜单结构，直接用第一个角色的菜单结构即可
  if (roles.value.length > 0) menus.value = roles.value[0].menus
}

// 选中角色
const selectRole = (row) => {
  editRole.id = row.id
  editRole.name = row.name
  editRole.nameZh = row.nameZh
  editRole.enabled = row.enabled
  editRole.perms = row.perms.map(p => p.id)
  checkedMenuIds.value = getMenuIds(row.menus)
}

// 获取所有菜单 id
const getMenuIds = (menus) => {
  let ids = []
  menus.forEach(menu => {
    ids.push(menu.id)
    if (menu.children && menu.children.length) {
      ids = ids.concat(getMenuIds(menu.children))
    }
  })
  return ids
}

// 权限分配
const handlePermChange = (val) => {
  editRole.perms = val
}

// 菜单分配
const handleMenuCheck = (checkedKeys) => {
  checkedMenuIds.value = checkedKeys
}

// 保存角色
const saveRole = async () => {
  // 权限对象转 id
  const permsIds = editRole.perms
  // 菜单 id
  const menuIds = checkedMenuIds.value
  // 编辑角色信息
await request.put('/admin/role', {
  id: editRole.id,
  name: editRole.name,
  nameZh: editRole.nameZh,
  enabled: editRole.enabled,
  perms: editRole.perms.map(id => ({ id })),
  menus: editRole.menus
})
  // 菜单分配
await request.put(`/admin/role/menu?rid=${editRole.id}`, {
  menusIds: checkedMenuIds.value
})
  ElMessage.success('保存成功')
  fetchRoles()
}

// 修改角色状态
const updateRoleStatus = async (row) => {
  await request.put('/admin/role/status', {
    id: row.id,
    enabled: row.enabled
  })
  ElMessage.success('状态已更新')
  fetchRoles()
}

// 新增角色
const addRole = () => {
  Object.assign(editRole, {
    id: null,
    name: '',
    nameZh: '',
    enabled: true,
    perms: [],
    menus: []
  })
  checkedMenuIds.value = []
}

// 取消编辑
const resetEdit = () => {
  if (editRole.id) {
    const role = roles.value.find(r => r.id === editRole.id)
    if (role) selectRole(role)
  } else {
    addRole()
  }
}

onMounted(async () => {
  await fetchRoles()
  await fetchPerms()
  fetchMenus()
})
</script>