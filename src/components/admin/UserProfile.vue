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
						<span :class="row.enabled ? 'enabled' : 'disabled'">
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
			</el-table>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '@/utils/request'

const users = ref([])
const loading = ref(true)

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
