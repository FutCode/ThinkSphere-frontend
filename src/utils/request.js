import axios from 'axios'
const URL =  "https://ts.anka1.top/api"
// create an axios instance
const service = axios.create({
	baseURL: URL, // url = base url + request url
	timeout: 10000, // request timeout
	withCredentials: true,
	crossDomain: true,
	// headers: {
	// 	'Content-Type': 'application/json'
	// }
})

// http request 拦截器
service.interceptors.request.use(
	config => {
		return config
	},
	error => {
		return Promise.reject(error)
	}
)
service.interceptors.response.use(
	response => {
		console.log('响应拦截器 - 状态码:', response.status)
		console.log('响应拦截器 - 响应数据:', response.data)
		console.log('响应拦截器 - 数据类型:', typeof response.data)
		
		if(response.status == 200){
			// // 如果响应数据为空，返回一个表示成功的默认对象
			// if (response.data === null || response.data === undefined || response.data === '') {
			// 	return { code: 200, message: '操作成功', result: null }
			// }
			return response.data
		}
		return -1;
	},
	error => {
		console.log('响应拦截器 - 错误:', error)
		return Promise.reject(error)
	}
)

export default service