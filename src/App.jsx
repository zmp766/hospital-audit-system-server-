import React, { useState } from 'react';
import { Layout, Result } from 'antd';
import AppRoutes from './routes';
import AppHeader from './components/layout/Header';
import AppSider from './components/layout/Sider';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import './styles/index.css';
import './styles/global.css'; // 引入全局样式

const { Content } = Layout;

const App = () => {
    // 侧边栏折叠状态管理
    const [collapsed, setCollapsed] = useState(false);

    // 处理侧边栏折叠/展开
    const handleCollapse = () => {
        setCollapsed(!collapsed);
    };

    return (
        // 使用AuthProvider包裹整个应用，提供全局认证上下文
        <AuthProvider>
            <Layout style={{ minHeight: '100vh' }}>
                {/* 侧边栏组件 - 接收折叠状态作为参数 */}
                <AppSider collapsed={collapsed} />

                <Layout className="site-layout">
                    {/* 头部导航组件 - 传递折叠状态和切换方法 */}
                    <AppHeader
                        collapsed={collapsed}
                        onCollapse={handleCollapse}
                    />

                    {/* 主内容区域 - 包含路由和错误边界 */}
                    <Content style={{
                        margin: '24px 16px',
                        padding: 24,
                        background: '#fff',
                        minHeight: 280,
                        borderRadius: 4
                    }}>
                        <ErrorBoundary fallback={
                            <Result
                                status="error"
                                title="页面加载出错"
                                subTitle="发生未知错误，请刷新页面重试"
                                extra={
                                    <button
                                        onClick={() => window.location.reload()}
                                        style={{
                                            padding: '8px 16px',
                                            backgroundColor: '#1890ff',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: 4,
                                            cursor: 'pointer'
                                        }}
                                    >
                                        刷新页面
                                    </button>
                                }
                            />
                        }>
                            <AppRoutes />
                        </ErrorBoundary>
                    </Content>
                </Layout>
            </Layout>
        </AuthProvider>
    );
};

export default App;