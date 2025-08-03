// src/api/request.js
import axios from 'axios';
import { message } from 'antd';
import { logout } from '../utils/auth';

const service = axios.create({
    baseURL: process.env.REACT_APP_API_BASE_URL,
    timeout: 10000,

    // 添加默认请求头
    headers: {
        'Content-Type': 'application/json; charset=utf-8' // 全局默认设置
    }
});
// 请求拦截器
service.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        console.error('请求错误:', error);
        return Promise.reject(error);
    }
);

// 响应拦截器
service.interceptors.response.use(
    (response) => {
        // 对于Blob类型的响应，直接返回完整response对象
        if (response.request?.responseType === 'blob') {
            return response;
        }

        // 统一处理其他类型的响应格式
        if (response.data && typeof response.data === 'object') {
            return response.data;
        }
        return {
            success: false,
            message: '响应格式不正确',
            data: response.data
        };
    },
    (error) => {
        const { response } = error;
        let errorMessage = '请求失败，请稍后再试';

        if (response) {
            const { status, data } = response;

            if (status === 401) {
                errorMessage = '登录状态已过期，请重新登录';
                logout();
            } else if (status === 400) {
                errorMessage = data?.message || '请求参数错误';
            } else if (status === 403) {
                errorMessage = '权限不足，无法执行此操作';
            } else if (status === 404) {
                errorMessage = '请求的资源不存在';
            } else if (status === 500) {
                errorMessage = '服务器内部错误，请联系管理员';
            } else if (data?.message) {
                errorMessage = data.message;
            }
        } else if (error.message) {
            errorMessage = error.message;
        }

        message.error(errorMessage);
        console.error('请求错误:', error);

        return Promise.reject({
            ...error,
            message: errorMessage
        });
    }
);

export default service;