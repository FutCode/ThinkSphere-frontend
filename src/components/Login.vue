<template>
  <div class="login-body">
    <div class="login-panel">
      <div class="login-title">ThinkSphere - 思域</div>
      <el-form :model="formData" :rules="rules" ref="formDataRef">
        
        <!-- 用户名输入框 -->
        <el-form-item prop="username">
          <el-input
            placeholder="请输入账号"
            v-model="formData.username"
            size="large"
            type="text"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 密码输入框 -->
        <el-form-item prop="password">
          <el-input
            placeholder="请输入密码"
            v-model="formData.password"
            size="large"
            type="password"
            @keyup.enter.native="login()"
          >
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="">
          <el-button
            type="primary"
            style="width: 100%;"
            @click="login()"
            size="large"
          >登录</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, } from 'vue'
// Element-Plus的依赖采用的是自动导入，所以这里无需显示的引入，其他地方的element-plus引用同理
// import { ElMessage } from 'element-plus';
import service from '@/utils/request';      //这里使用自行封装的axios，下文已给出，照搬后修改运行端口即可
import { useRouter } from 'vue-router';

import { User, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus';
import { storage } from '@/store/store'

try {
  var saved_username = storage.get('username')
  console.log(saved_username)
  if (saved_username != 'username') {
    var saved_password = storage.get('password')
    service.post('/login', {
        username: saved_username,
        password: saved_password
        })
        .then(successResponse => {
        console.log(successResponse)
        // console.log(successResponse.code)
        if (successResponse.code === 200) {//在 JavaScript 中，三个等号（===）表示全等比较，也叫严格相等。它会同时比较值和类型，只有当两者都相等时，结果才为 true。
            // ElMessage.success({message: successResponse.data.username + "，欢迎回来！"});
            ElMessage.success({message: "自动登录成功，欢迎回来！"});
            router.push('/index');
        }
        else {
            ElMessage.error('自动登录失败：' + successResponse.message);
        }
        })
        .catch(failResponse => {
        ElMessage.error('发生错误：' + failResponse)
        })
      }
} catch (error) {
  console.log(error)
}


// const checkCodeUrl = "api/checkCode?" + new Date().getTime();
//表单
const formDataRef = ref();
let formData = reactive({
    username: "",
    password: ""
});
const rules = {
    username: [{
        required: true,
        message: "请输入用户名"
    }],
    password: [{
        required: true,
        message: "请输入密码"
    }],
    // checkCode: [{
    //     required: true,
    //     message: "请输入验证码"
    // }],
}

const router = useRouter();

const login = () => {
    var form_obj = JSON.parse(JSON.stringify(formData));
    // console.log(form_obj);
    // console.log(form_obj.username);
    // console.log(form_obj.password);

    // axios.post("/login", form_obj).then(res => {
    //     if (res) {
    //         ElMessage({
    //             message: '登录成功',
    //             type: 'success',
    //         })

    //         let tokenObj = { token: " isLogin", startTime: new Date().getTime() };
    //         window.localStorage.setItem("isLogin", JSON.stringify(tokenObj));
    //         localStorage.setItem("username", JSON.parse(JSON.stringify(formData.username)));

    //         router.push("/");

    //     } else {
    //         ElMessage.error('账号或密码错误！！！登录失败！！！')
    //     }
    // });
    service.post('/login', {
        username: form_obj.username,
        password: form_obj.password
        })
        .then(successResponse => {
        console.log(successResponse)
        // console.log(successResponse.code)
        if (successResponse.code === 200) {//在 JavaScript 中，三个等号（===）表示全等比较，也叫严格相等。它会同时比较值和类型，只有当两者都相等时，结果才为 true。
            // ElMessage.success({message: successResponse.data.username + "，欢迎回来！"});
            ElMessage.success({message: "欢迎回来！"});
            // 使用localstorage记住账号密码用于自动登录
            storage.set('username', form_obj.username)
            storage.set('password', form_obj.password)
            // let tokenObj = { token: " isLogin", startTime: new Date().getTime() };
            // window.localStorage.setItem("isLogin", JSON.stringify(tokenObj));
            router.push('/index');
        }
        else {
            ElMessage.error('登录失败：' + successResponse.message);
        }
        })
        .catch(failResponse => {
        ElMessage.error('发生错误：' + failResponse)
        })
};
</script>

<style lang="scss" scoped >
.login-body {
    background: url("https://bing.img.run/rand.php") center center no-repeat;
    background-size: cover; // 自动裁切填充，不拉伸
    height: 100%;
    width: 100%;
    position: fixed;
    left: 0;
    top: 0;

    .login-panel {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        right: 0;
        margin: auto;

        padding: 25px;
        width: 26%;
        min-width: 460px;
        height: 30%;
        min-height: 300px;
        background: rgba(255, 255, 255, 0.6);
        border-radius: 5%;
        box-shadow: 2px 2px 10px #ddd;

        .login-title {
            font-size: 22px;
            text-align: center;
            margin-bottom: 22px;
        }
    }
}

/* 控制输入框前缀图标的大小和位置 */
:deep(.el-input .el-input__prefix) {
  margin-left: 0px;       /* 让图标稍微贴边，不会占太宽 */
  display: flex;
  align-items: center;    /* 垂直居中 */
}

:deep(.el-input .el-input__prefix .el-icon) {
  font-size: 16px;        /* 调小图标大小（默认是 1em ≈ 20px，可以改成 14px~16px） */
  color: #909399;         /* 颜色柔和点，和 placeholder 匹配 */
}

</style>