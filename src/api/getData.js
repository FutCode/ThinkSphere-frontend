import request from '../utils/request.js'
export function login(data) {
	return request({
		url: '/login/login',//请求接口
		method: 'post',//请求方式
		data
	})
}
//根据条件分页查询学生
export function getStudentByConditionLimit(data){
	return request({
		url : '/student/getStudentByConditionLimit',//请求路径
		method : "post",//请求方式
		data//请求参数
	})
}
//根据条件分页查询学生
export function getStudentByConditionLimitNew(data){
	return request({
		url : '/student/getStudentByConditionLimitNew',//请求路径
		method : "post",//请求方式
		data//请求参数
	})
}