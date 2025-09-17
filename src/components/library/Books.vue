<template>
  <div>
    <el-row style="height: 840px;">
      <search-bar @onSearch="searchResult" ref="searchBar"></search-bar>
      <el-tooltip
        effect="dark"
        placement="right"
        v-for="item in books.slice((currentPage-1)*pagesize,currentPage*pagesize)"
        :key="item.id"
      >
        <template #content>
          <p style="font-size: 14px; margin-bottom: 6px;">{{ item.title }}</p>
          <p style="font-size: 13px; margin-bottom: 6px;">
            <span>{{ item.author }}</span> /
            <span>{{ item.date }}</span> /
            <span>{{ item.press }}</span>
          </p>
          <p style="width: 300px" class="abstract">{{ item.abs }}</p>
        </template>
        <el-card
          style="width: 135px; margin-bottom: 20px; height: 233px; float: left; margin-right: 15px"
          class="book"
          :body-style="{ padding: '10px' }"
          shadow="hover"
        >
          <div class="cover" @click="editBook(item)">
            <img :src="item.cover" alt="封面" />
          </div>
          <div class="info">
            <div class="title">
              <a href="">{{ item.title }}</a>
            </div>
            <i class="el-icon-delete" @click="deleteBook(item.id)"></i>
          </div>
          <div class="author">{{ item.author }}</div>
        </el-card>
      </el-tooltip>
      <edit-form @onSubmit="loadBooks()" ref="edit"></edit-form>
    </el-row>
    <el-row>
      <el-pagination
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-size="pagesize"
        :total="books.length"
      />
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, getCurrentInstance } from 'vue'
import EditForm from './EditForm.vue'
import SearchBar from './SearchBar.vue'

const { proxy } = getCurrentInstance()

// Define reactive data
const books = ref([])
const currentPage = ref(1)
const pagesize = ref(17)

// Template refs
const searchBar = ref()
const edit = ref()

// Load books from API
const loadBooks = () => {
  proxy.$axios.get('/books').then(resp => {
    if (resp && resp.status === 200) {
      books.value = resp.data
    }
  })
}

// Handle page change
const handleCurrentChange = (page) => {
  currentPage.value = page
  console.log(currentPage.value)
}

// Search functionality
const searchResult = () => {
  proxy.$axios
    .get('/search?keywords=' + searchBar.value.keywords)
    .then(resp => {
      if (resp && resp.status === 200) {
        books.value = resp.data
      }
    })
}

// Delete book
const deleteBook = (id) => {
  proxy.$confirm('此操作将永久删除该书籍, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    proxy.$axios
      .post('/delete', { id: id })
      .then(resp => {
        if (resp && resp.status === 200) {
          loadBooks()
        }
      })
  }).catch(() => {
    proxy.$message({
      type: 'info',
      message: '已取消删除'
    })
  })
}

// Edit book
const editBook = (item) => {
  edit.value.dialogFormVisible = true
  edit.value.form = {
    id: item.id,
    cover: item.cover,
    title: item.title,
    author: item.author,
    date: item.date,
    press: item.press,
    abs: item.abs,
    category: {
      id: item.category.id.toString(),
      name: item.category.name
    }
  }
}

// Load books on component mount
onMounted(() => {
  loadBooks()
})
</script>

<style scoped>
@media (hover: hover) {
    a:hover {
        background-color: hsla(150, 1%, 56%, 0.2); 
        color: #66ccff !important;
    }
}
.cover {
  width: 115px;
  height: 172px;
  margin-bottom: 7px;
  overflow: hidden;
  cursor: pointer;
}

img {
  width: 115px;
  height: 172px;
}

.title {
  font-size: 14px;
  text-align: left;
}

.author {
  color: #333;
  width: 102px;
  font-size: 13px;
  margin-bottom: 6px;
  text-align: left;
}

.abstract {
  display: block;
  line-height: 17px;
}

.el-icon-delete {
  cursor: pointer;
  float: right;
}

.switch {
  display: flex;
  position: absolute;
  left: 780px;
  top: 25px;
}

a {
  text-decoration: none;
}

a:link,
a:visited,
a:focus {
  color: #3377aa;
}
</style>