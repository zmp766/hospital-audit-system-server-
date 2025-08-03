import React from 'react';
import { Layout, Menu } from 'antd';
import { useAuth } from '../../context/AuthContext';
import {
    HomeOutlined,
    UserOutlined,
    SettingOutlined,
    ProjectOutlined,
    LogoutOutlined
} from '@ant-design/icons';
import { NavLink, useNavigate } from 'react-router-dom';

const { Header, Sider, Content } = Layout;

const AppLayout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        {
            key: 'dashboard',
            icon: <HomeOutlined />,
            label: <NavLink to="/dashboard">仪表盘</NavLink>
        },
        {
            key: 'users',
            icon: <UserOutlined />,
            label: <NavLink to="/users">用户管理</NavLink>
        },
        {
            key: 'rules',
            icon: <SettingOutlined />,
            label: <NavLink to="/rules">审计规则</NavLink>
        },
        {
            key: 'projects',
            icon: <ProjectOutlined />,
            label: <NavLink to="/projects">审计项目</NavLink>
        }
    ];

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider theme="dark">
                <div className="logo" style={{ padding: '20px', textAlign: 'center' }}>
                    <h1 style={{ color: 'white', margin: 0 }}>医院审计系统</h1>
                </div>
                <Menu theme="dark" mode="inline" defaultSelectedKeys={['dashboard']} items={menuItems} />
            </Sider>
            <Layout>
                <Header style={{ background: '#fff', padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ padding: '0 20px' }}>
                        <h2 style={{ margin: 0 }}>医院审计平台</h2>
                    </div>
                    <div style={{ padding: '0 20px' }}>
                        <span style={{ marginRight: '10px' }}>欢迎，{user?.email || '管理员'}</span>
                        <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                            <LogoutOutlined /> 退出
                        </button>
                    </div>
                </Header>
                <Content style={{ padding: '20px', margin: '16px', background: '#fff' }}>
                    {children}
                </Content>
            </Layout>
        </Layout>
    );
};

export default AppLayout;