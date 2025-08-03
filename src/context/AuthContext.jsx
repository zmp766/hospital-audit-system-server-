import React, { createContext, useContext, useState, useEffect } from 'react';
import { autoLogin, logout, login } from '../utils/auth';

// 定义上下文类型接口（TypeScript 风格注释，便于理解类型）
/**
 * @typedef {Object} User
 * @property {string} id - 用户唯一标识
 * @property {string} employeeId - 用户工号
 * @property {string} email - 用户邮箱
 * @property {string} name - 用户名
 * @property {string} role - 用户角色（如 admin/auditor/user）
 */

/**
 * @typedef {Object} AuthContextType
 * @property {User|null} user - 当前登录用户信息
 * @property {boolean} isAuthenticated - 是否已认证
 * @property {(employeeId: string, password: string) => Promise<User>} login - 登录方法
 * @property {() => void} logout - 退出登录方法
 * @property {boolean} loading - 认证状态加载中
 */

// 创建上下文（初始值为 null，使用时需在 AuthProvider 中提供有效值）
const AuthContext = createContext(/** @type {AuthContextType|null} */ (null));

/**
 * 认证上下文提供者组件，用于管理全局登录状态
 * @param {Object} props
 * @param {React.ReactNode} props.children - 子组件
 * @returns {JSX.Element}
 */
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(/** @type {User|null} */ (null));
    const [loading, setLoading] = useState(true);

    // 初始化时自动登录（从 localStorage 恢复状态）
    useEffect(() => {
        const initAuth = async () => {
            try {
                const userData = await autoLogin();
                setUser(userData);
            } catch (error) {
                console.error('初始化认证失败:', error);
                setUser(null);
            } finally {
                setLoading(false); // 无论成功失败，都结束加载状态
            }
        };

        initAuth();
    }, []);

    /**
     * 登录方法 - 调用登录接口并更新上下文状态
     * @param {string} employeeId - 用户工号
     * @param {string} password - 用户密码
     * @returns {Promise<User>} - 返回用户信息
     */
    const handleLogin = async (employeeId, password) => {
        if (loading) return Promise.reject(new Error('认证状态加载中，请稍后再试'));

        try {
            const userData = await login(employeeId, password);
            setUser(userData); // 登录成功后更新用户状态
            return userData;
        } catch (error) {
            console.error('登录失败:', error);
            throw error; // 抛出错误供调用方处理
        }
    };

    /**
     * 退出登录方法 - 清除本地存储并更新上下文状态
     */
    const handleLogout = () => {
        logout(); // 清除 localStorage 中的 token 和用户信息
        setUser(null); // 更新上下文状态为未登录
    };

    // 提供给上下文的值
    const contextValue = {
        user,
        isAuthenticated: !!user, // 当 user 存在时视为已认证
        login: handleLogin,
        logout: handleLogout,
        loading
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

/**
 * 自定义 Hook - 用于在组件中获取认证上下文
 * @returns {AuthContextType} - 认证上下文对象
 * @throws {Error} - 若在 AuthProvider 外部使用则抛出错误
 */
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};