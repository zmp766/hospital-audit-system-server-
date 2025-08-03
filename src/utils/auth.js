// src/utils/auth.js
import request from '../api/request';
import { message } from 'antd';

// 测试用的用户名和密码
const TOKEN_KEY = 'token';
const USER_INFO_KEY = 'user';

// 登录函数
export const login = async (employeeId,password) => {
    try {
        const { token, user } = await request.post('/auth/login', {
            employeeId,
            password,
        });
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        return user;
    } catch (error) {
        console.error('登录失败:', error);
        throw error;
    }
};

// 自动登录（验证token）
export const autoLogin = async () => {
    try {
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) return null;

        // 直接从 localStorage 中获取用户信息
        const userInfo = localStorage.getItem(USER_INFO_KEY);
        if (userInfo) {
            return JSON.parse(userInfo);
        }
        return null;
    } catch (error) {
        console.error('自动登录失败:', error);
        logout(); // 清除无效token
        return null;
    }
};

// 登出函数
export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    message.info('已成功退出登录');
};

// 获取当前用户（新增）
export const getCurrentUser = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};

// 检查是否已登录
export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};

