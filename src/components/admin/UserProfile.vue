<template>
	<div class="user-profile">
		<h2>用户信息列表</h2>
		<div v-if="loading" class="loading">加载中...</div>
		<div v-else>
			<el-table :data="users" style="width: 100%" border: false>
				<el-table-column prop="id" label="ID" width="60" />
				<el-table-column prop="username" label="用户名" width="120" />
				<el-table-column prop="name" label="姓名" width="120" />
				<el-table-column prop="phone" label="手机号" width="140">
					<template v-slot="{ row }">
						{{ row.phone || '-' }}
					</template>
				</el-table-column>
				<el-table-column prop="email" label="邮箱" width="180">
					<template v-slot="{ row }">
						{{ row.email || '-' }}
					</template>
				</el-table-column>
				<el-table-column prop="enabled" label="状态" width="80">
					<template v-slot="{ row }">
						<span :class="row.enabled ? 'enabled' : 'disabled'" style="cursor:pointer;user-select:none" @click.stop="toggleStatus(row)">
							{{ row.enabled ? '启用' : '禁用' }}
						</span>
					</template>
				</el-table-column>
				<el-table-column prop="roles" label="角色">
					<template v-slot="{ row }">
						<span v-for="role in row.roles" :key="role.id" class="role-tag">
							{{ role.nameZh }}
						</span>
					</template>
				</el-table-column>
				<el-table-column label="操作" width="100">
					<template v-slot="{ row }">
						<el-button type="primary" size="small" @click="openEdit(row)">编辑</el-button>
					</template>
				</el-table-column>
			</el-table>
		</div>
		</div>

		<el-dialog v-model="editDialogVisible" title="编辑用户信息" width="400px" :close-on-click-modal="false">
			<el-form :model="editForm" label-width="80px">
				<el-form-item label="用户名">
					<el-input v-model="editForm.username" disabled />
				</el-form-item>
				<el-form-item label="姓名">
					<el-input v-model="editForm.name" />
				</el-form-item>
				<el-form-item label="手机号">
					<el-input v-model="editForm.phone" />
				</el-form-item>
				<el-form-item label="邮箱">
					<el-input v-model="editForm.email" />
				</el-form-item>
				<!-- 状态相关内容已移除，避免非法嵌套 -->
				<el-form-item label="角色">
					<el-select v-model="editForm.roleIds" multiple placeholder="请选择角色" style="width: 100%">
						<el-option v-for="role in allRoles" :key="role.id" :label="role.nameZh" :value="role.id" />
					</el-select>
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="editDialogVisible = false">取消</el-button>
				<el-button type="primary" :loading="editFormLoading" @click="handleEditSubmit">保存</el-button>
			</template>
		</el-dialog>
</template>

<script setup>
const toggleStatus = async (user) => {
	const newStatus = !user.enabled
	try {
		const res = await request({
			url: '/admin/user/status',
			method: 'PUT',
			data: { id: user.id, username: user.username, enabled: newStatus }
		})
		if (res.code === 200) {
			fetchUsers()
		}
	} catch (e) {
		// 错误处理
	}
}
import { ref, onMounted } from 'vue'
import request from '@/utils/request'

const users = ref([])
const loading = ref(true)
const editDialogVisible = ref(false)
const editForm = ref({})
const editFormLoading = ref(false)
const allRoles = ref([
	{ id: 1, name: 'sysAdmin', nameZh: '系统管理员' },
	{ id: 2, name: 'contentManager', nameZh: '内容管理员' },
	{ id: 3, name: 'visitor', nameZh: '访客' }
])

const fetchUsers = async () => {
	try {
		const res = await request({ url: '/admin/user', method: 'GET' })
		if (res.code === 200 && Array.isArray(res.result)) {
			users.value = res.result
		}
	} catch (e) {
		// 错误处理
	} finally {
		loading.value = false
	}
}

const openEdit = (user) => {
	editForm.value = {
		id: user.id,
		username: user.username,
		name: user.name,
		phone: user.phone,
		email: user.email,
		enabled: user.enabled,
		roleIds: user.roles ? user.roles.map(r => r.id) : []
	}
	editDialogVisible.value = true
}

const handleEditSubmit = async () => {
		editFormLoading.value = true
		try {
			// 构造 roles 数组
			const roles = allRoles.value.filter(role => editForm.value.roleIds.includes(role.id))
			const submitData = {
				id: editForm.value.id,
				username: editForm.value.username,
				name: editForm.value.name,
				phone: editForm.value.phone,
				email: editForm.value.email,
				roles
			}
			const res = await request({
				url: '/admin/user',
				method: 'PUT',
				data: submitData
			})
			if (res.code === 200) {
				editDialogVisible.value = false
				fetchUsers()
			}
		} catch (e) {
			// 错误处理
		} finally {
			editFormLoading.value = false
		}
}

onMounted(fetchUsers)
</script>

<style scoped>
.user-profile {
	padding: 24px;
}
.role-tag {
	display: inline-block;
	background: #e0f7fa;
	color: #00796b;
	border-radius: 4px;
	padding: 2px 8px;
	margin: 0 2px;
	font-size: 12px;
}
.enabled {
	color: #4caf50;
	font-weight: bold;
}
.disabled {
	color: #f44336;
	font-weight: bold;
}
.loading {
	color: #888;
	font-size: 16px;
	margin: 24px 0;
}
</style>
