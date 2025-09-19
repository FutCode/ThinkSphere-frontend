<template>
  <div class="article-management">
    <!-- 顶部操作栏 -->
    <div class="toolbar">
      <el-button type="primary" @click="openDialog()">新增文章</el-button>
    </div>

    <!-- 文章表格 -->
    <el-table :data="articles" border: false style="width: 100%">
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column label="封面" width="120">
        <template #default="{ row }">
          <el-image
            v-if="row.articleCover"
            :src="row.articleCover"
            style="width: 100px; height: 60px; object-fit: cover"
          />
        </template>
      </el-table-column>
      <el-table-column prop="articleTitle" label="标题" min-width="200" />
      <el-table-column prop="articleAbstract" label="摘要" min-width="250" />
      <el-table-column
        prop="articleDate"
        label="发布时间"
        width="180"
        :formatter="formatDate"
      />
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteArticle(row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        background
        layout="prev, pager, next, jumper"
        :page-size="pageSize"
        :current-page="currentPage"
        :total="total"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑文章' : '新增文章'" width="90%">
      <el-form :model="form" label-width="100px" class="article-form">
        <el-form-item label="标题">
          <el-input v-model="form.articleTitle" />
        </el-form-item>
        <el-form-item label="摘要">
          <el-input v-model="form.articleAbstract" type="textarea" />
        </el-form-item>
        <el-form-item label="封面链接">
          <el-input v-model="form.articleCover" />
        </el-form-item>
        <!-- 新增：文章发布时间 -->
        <el-form-item label="发布时间">
          <el-date-picker
            v-model="form.articleDate"
            type="datetime"
            placeholder="选择日期时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DDTHH:mm:ss" 
            style="width: 100%;"
          />
        </el-form-item>
        <!-- Markdown 编辑器 -->
        <el-form-item label="正文内容" class="editor-wrapper">
          <MdEditor
            v-model="form.articleContentMd"
            @onHtmlChanged="(html) => (form.articleContentHtml = html)"
            previewTheme="github"
            codeTheme="atom"
            style="height: 500px"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveArticle">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import service from "@/utils/request";

// 正确导入方式：使用解构导入
import { MdEditor } from "md-editor-v3";
import "md-editor-v3/lib/style.css";

const articles = ref([]);
const currentPage = ref(1);
const pageSize = ref(5);
const total = ref(0);

const dialogVisible = ref(false);
const form = ref({});

// 获取文章列表
const loadArticles = async () => {
  try {
    const res = await service.get(`/article/${pageSize.value}/${currentPage.value}`);
    if (res.code === 200) {
      const result = res.result;
      articles.value = result.content;       // 列表数据
      total.value = result.totalElements;    // 总条数
      currentPage.value = result.pageNumber + 1; // 后端从0开始计数，前端+1
    } else {
      ElMessage.error(res.message || "加载失败");
    }
  } catch (e) {
    console.error(e);
    ElMessage.error("请求出错");
  }
};


// 打开新增/编辑弹窗
const openDialog = (row) => {
  if (row) {
    form.value = { ...row }; // 编辑
  } else {
    form.value = {}; // 新增
  }
  dialogVisible.value = true;
};

// 保存文章
const saveArticle = async () => {
  try {
    const res = await service.post("/admin/content/article", form.value);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      dialogVisible.value = false;
      loadArticles();
    }
  } catch (e) {
    console.error(e);
  }
};

// 删除文章
const deleteArticle = (id) => {
  ElMessageBox.confirm("确定要删除该文章吗？", "提示", {
    type: "warning",
  })
    .then(async () => {
      const res = await service.delete(`/admin/content/article/${id}`);
      if (res.code === 200) {
        ElMessage.success("删除成功");
        loadArticles();
      }
    })
    .catch(() => {});
};

// 分页切换
const handlePageChange = (page) => {
  currentPage.value = page;
  loadArticles();
};

// 格式化日期
const formatDate = (row, column, cellValue) => {
  if (!cellValue) return "";
  const date = new Date(cellValue);
  return date.toLocaleString();
};

onMounted(() => {
  loadArticles();
});
</script>

<style scoped>
.article-management {
  padding: 20px;
}
.toolbar {
  margin-bottom: 20px;
}
.pagination {
  margin-top: 20px;
  text-align: right;
}
.article-form {
  max-height: 70vh;
  overflow-y: auto;
}
.editor-wrapper {
  width: 100%;
}
</style>
