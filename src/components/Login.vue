<template>
  <div class="login-body">
    <div class="login-panel">
      <div class="login-title">ThinkSphere - 思域</div>
      
      <!-- 切换登录/注册模式的选项卡 -->
      <el-tabs v-model="activeTab" @tab-click="handleTabChange">
        <el-tab-pane label="登录" name="login"></el-tab-pane>
        <el-tab-pane label="注册" name="register"></el-tab-pane>
      </el-tabs>

      <el-form :model="formData" :rules="currentRules" ref="formDataRef">
        
        <!-- 用户名输入框 -->
        <el-form-item prop="username">
          <el-input
            :placeholder="isRegisterMode ? '请输入注册账号' : '请输入账号'"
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
            :placeholder="isRegisterMode ? '请输入注册密码' : '请输入密码'"
            v-model="formData.password"
            size="large"
            type="password"
            @keyup.enter.native="isRegisterMode ? register() : login()"
          >
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 确认密码输入框（仅注册模式显示） -->
        <el-form-item v-if="isRegisterMode" prop="confirmPassword">
          <el-input
            placeholder="请再次输入密码"
            v-model="formData.confirmPassword"
            size="large"
            type="password"
            @keyup.enter.native="register()"
          >
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 真实姓名输入框（仅注册模式显示） -->
        <el-form-item v-if="isRegisterMode" prop="name">
          <el-input
            placeholder="请输入真实姓名"
            v-model="formData.name"
            size="large"
            type="text"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 手机号输入框（仅注册模式显示） -->
        <el-form-item v-if="isRegisterMode" prop="phone">
          <el-input
            placeholder="请输入手机号"
            v-model="formData.phone"
            size="large"
            type="tel"
          >
            <template #prefix>
              <el-icon><Phone /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 邮箱输入框（仅注册模式显示） -->
        <el-form-item v-if="isRegisterMode" prop="email">
          <el-input
            placeholder="请输入邮箱地址"
            v-model="formData.email"
            size="large"
            type="email"
            @keyup.enter.native="register()"
          >
            <template #prefix>
              <el-icon><Message /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="">
          <el-button
            type="primary"
            style="width: 100%;"
            @click="isRegisterMode ? register() : login()"
            size="large"
            :loading="submitting"
          >{{ isRegisterMode ? '注册' : '登录' }}</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import service from '@/utils/request'
import { useRouter } from 'vue-router'
import { User, Lock, Phone, Message } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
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
// 表单相关
const formDataRef = ref();
const activeTab = ref('login');
const submitting = ref(false);
const isRegisterMode = computed(() => activeTab.value === 'register');

let formData = reactive({
    username: "",
    password: "",
    confirmPassword: "",
    name: "",
    phone: "",
    email: ""
});

// 登录验证规则
const loginRules = {
    username: [{
        required: true,
        message: "请输入用户名",
        trigger: "blur"
    }],
    password: [{
        required: true,
        message: "请输入密码",
        trigger: "blur"
    }]
};

// 注册验证规则
const registerRules = {
    username: [
        {
            required: true,
            message: "请输入用户名",
            trigger: "blur"
        },
        {
            min: 3,
            max: 20,
            message: "用户名长度应在 3-20 个字符",
            trigger: "blur"
        }
    ],
    name: [
        {
            required: true,
            message: "请输入真实姓名",
            trigger: "blur"
        },
        {
            min: 2,
            max: 10,
            message: "姓名长度应在 2-10 个字符",
            trigger: "blur"
        }
    ],
    phone: [
        {
            required: true,
            message: "请输入手机号",
            trigger: "blur"
        },
        {
            pattern: /^1[3-9]\d{9}$/,
            message: "请输入正确的手机号格式",
            trigger: "blur"
        }
    ],
    email: [
        {
            required: true,
            message: "请输入邮箱",
            trigger: "blur"
        },
        {
            type: 'email',
            message: "请输入正确的邮箱格式",
            trigger: "blur"
        }
    ],
    password: [
        {
            required: true,
            message: "请输入密码",
            trigger: "blur"
        },
        {
            min: 6,
            max: 20,
            message: "密码长度应在 6-20 个字符",
            trigger: "blur"
        }
    ],
    confirmPassword: [
        {
            required: true,
            message: "请再次输入密码",
            trigger: "blur"
        },
        {
            validator: (rule, value, callback) => {
                if (value !== formData.password) {
                    callback(new Error('两次输入的密码不一致'));
                } else {
                    callback();
                }
            },
            trigger: "blur"
        }
    ]
};

const currentRules = computed(() => {
    return isRegisterMode.value ? registerRules : loginRules;
});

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
        }, {
        headers: {
            'Content-Type': 'application/json'
        }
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

// 注册功能 - 只发送 username 和 password 的 JSON 格式
const register = async () => {
    if (!formDataRef.value) return;
    
    try {
        const valid = await formDataRef.value.validate();
        if (!valid) return;
        
        submitting.value = true;
        
        // 数据验证和清理
        const username = formData.username.trim();
        const password = formData.password;
        const name = formData.name.trim();
        const phone = formData.phone.trim();
        const email = formData.email.trim();
        
        // 基本验证
        if (!username || !password || !name || !phone || !email) {
            ElMessage.error('所有字段都不能为空');
            submitting.value = false;
            return;
        }
        
        // 准备注册数据 - 发送完整的User对象
        const requestData = {
            username: username,
            password: password,
            name: name,
            phone: phone,
            email: email
        };
        
        console.log('发送注册请求:', requestData);
        console.log('请求数据类型检查:', {
            username: typeof requestData.username,
            password: typeof requestData.password,
            name: typeof requestData.name,
            phone: typeof requestData.phone,
            email: typeof requestData.email
        });
        
        // 发送注册请求
        const response = await service.post('/register', requestData);
        
        console.log('注册响应:', response);
        
        // 根据后端返回结果处理
        if (response && response.code === 200) {
            // 注册成功
            ElMessage.success('注册成功！请登录');
            // 切换到登录模式
            activeTab.value = 'login';
            // 清空确认密码字段，保留用户名和密码方便登录
            formData.confirmPassword = '';
        } else {
            // 注册失败，显示错误信息
            const errorMsg = response?.message || '注册失败';
            ElMessage.error(errorMsg);
        }
    } catch (error) {
        console.error('注册失败:', error);
        // 处理网络错误或服务器错误
        if (error.response?.data?.message) {
            ElMessage.error(`注册失败: ${error.response.data.message}`);
        } else if (error.message) {
            ElMessage.error(`注册失败: ${error.message}`);
        } else {
            ElMessage.error('注册失败：网络或服务器错误');
        }
    } finally {
        submitting.value = false;
    }
};

// 切换选项卡处理
const handleTabChange = () => {
    // 清空表单验证
    if (formDataRef.value) {
        formDataRef.value.clearValidate();
    }
    // 清空注册专用字段
    formData.confirmPassword = '';
    formData.name = '';
    formData.phone = '';
    formData.email = '';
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
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        
        padding: 30px;
        width: 26%;
        min-width: 460px;
        max-width: 500px;
        /* 移除固定高度，改为自适应 */
        min-height: 300px;
        max-height: 90vh;
        overflow-y: auto;
        background: rgba(255, 255, 255, 0.6);
        border-radius: 5%;
        box-shadow: 2px 2px 10px #ddd;

        .login-title {
            font-size: 22px;
            text-align: center;
            margin-bottom: 20px;
        }
    }
}

/* 表单样式优化 */
:deep(.el-form) {
    margin-top: 10px;
}

:deep(.el-form-item) {
    margin-bottom: 20px;
}

:deep(.el-form-item:last-child) {
    margin-bottom: 0;
    margin-top: 25px;
}

/* 选项卡样式优化 */
:deep(.el-tabs__header) {
    margin-bottom: 25px;
}

:deep(.el-tabs__nav-wrap::after) {
    background-color: rgba(255, 255, 255, 0.3);
}

:deep(.el-tabs__item) {
    color: rgba(0, 0, 0, 0.7);
    font-weight: 500;
    padding: 0 20px;
}

:deep(.el-tabs__item.is-active) {
    color: #409EFF;
}

:deep(.el-tabs__active-bar) {
    background-color: #409EFF;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .login-panel {
    width: 90% !important;
    min-width: 320px !important;
    max-width: 420px !important;
    padding: 25px !important;
    border-radius: 10px !important;
  }
  
  .login-title {
    font-size: 20px !important;
  }
  
  :deep(.el-tabs__item) {
    padding: 0 15px !important;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .login-panel {
    width: 95% !important;
    padding: 20px !important;
    margin: 10px;
  }
}

</style>