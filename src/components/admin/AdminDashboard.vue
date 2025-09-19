<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <span class="status-title"></span>
      <span class="status-title-dot"></span>
      <span class="status-title-text">状态</span>
    </div>
    <div class="dashboard-status">
      <div class="status-item">
        <el-progress
          type="circle"
          :percentage="cpuPercent"
          :width="120"
          :stroke-width="8"
          color="#f7b885"
        />
        <div class="status-label">
          <span class="status-value">{{ cpuLoad }}<span class="status-unit">%</span></span>
          <span class="status-desc">CPU</span>
        </div>
      </div>
      <div class="status-item">
        <el-progress
          type="circle"
            :percentage="memPercent.toFixed(2)"
          :width="120"
          :stroke-width="8"
          color="#f7b885"
        />
        <div class="status-label">
          <span class="status-value">{{ memPercent.toFixed(2) }}<span class="status-unit">%</span></span>
          <span class="status-desc">内存</span>
        </div>
      </div>
    </div>
    <div class="dashboard-log">
      <div class="log-title">日志信息</div>
      <el-input
        type="textarea"
        :rows="8"
        v-model="log"
        readonly
        resize="vertical"
        placeholder="暂无日志"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import service from '@/utils/request'

const cpuLoad = ref(0)
const cpuPercent = ref(0)
const memPercent = ref(0)
const log = ref('')

const fetchStatus = async () => {
  // CPU
  const cpuResp = await service.get('/cpu')
  if (cpuResp && cpuResp.cpuLoad) {
    cpuLoad.value = Number(cpuResp.cpuLoad)
    cpuPercent.value = Number(cpuResp.cpuLoad)
  }
  // 内存
  const memResp = await service.get('/mem')
  if (memResp && memResp.totalMemory) {
    memPercent.value = (memResp.usedMemory / memResp.totalMemory) * 100
  }
  // 日志
  const logResp = await service.get('/log')
  if (logResp && logResp.log) {
    log.value = logResp.log
  }
}

onMounted(() => {
  fetchStatus()
  // 可选：定时刷新
  setInterval(fetchStatus, 5000)
})
</script>

<style scoped>
.dashboard-container {
  width: 100%;
  /* max-width: 600px; */
  margin: 80px auto 0 auto;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  padding: 32px 24px 24px 24px;
}
.dashboard-header {
  display: flex;
  align-items: center;
  margin-bottom: 32px;
}
.status-title-dot {
  width: 6px;
  height: 6px;
  background: #f7b885;
  border-radius: 50%;
  margin-right: 8px;
}
.status-title-text {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}
.dashboard-status {
  display: flex;
  gap: 48px;
  justify-content: center;
  margin-bottom: 32px;
}
.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.status-label {
  margin-top: 12px;
  text-align: center;
}
.status-value {
  font-size: 22px;
  font-weight: bold;
  color: #222;
}
.status-unit {
  font-size: 16px;
  color: #888;
  margin-left: 2px;
}
.status-desc {
  display: block;
  font-size: 15px;
  color: #888;
  margin-top: 2px;
}
.dashboard-log {
  margin-top: 24px;
}
.log-title {
  font-size: 16px;
  color: #f7b885;
  font-weight: 600;
  margin-bottom: 8px;
}
</style>