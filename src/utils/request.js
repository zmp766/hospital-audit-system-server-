import axios from 'axios';
import { message } from 'antd';
import { logout } from './auth';

// 创建axios实例
const request = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// 响应拦截器
request.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response) {
      // 处理401未授权
      if (error.response.status === 401) {
        message.error('登录已过期，请重新登录');
        logout();
        window.location.href = '/login';
      }
      // 处理其他错误
      return Promise.reject(error.response.data || { message: '请求失败' });
    }
    // 处理网络错误
    if (error.code === 'ECONNABORTED') {
      return Promise.reject({ message: '请求超时，请稍后重试' });
    }
    return Promise.reject({ message: '网络错误，请检查连接' });
  }
);

export default request;