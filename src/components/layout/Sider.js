// src/components/Layout/Sider.jsx
import React from 'react';
import { Layout, Menu } from 'antd';
import {
    HomeOutlined,
    UserOutlined,
    SettingOutlined,
    ProjectOutlined,
    FileTextOutlined,  // 新增：档案相关图标
    UploadOutlined,    // 新增：上传图标
    FolderOutlined     // 新增：文件夹图标
} from '@ant-design/icons';
import { NavLink } from 'react-router-dom';

const { Sider } = Layout;

const AppSider = ({ collapsed, user }) => {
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
        },
        // 新增档案相关菜单（注意这里的逗号不要遗漏）
        {
            key: 'archives',
            icon: <FileTextOutlined />,
            label: <NavLink to="/archives">档案列表</NavLink>
        },
        {
            key: 'archive-upload',
            icon: <UploadOutlined />,
            label: <NavLink to="/archives/upload">新增档案</NavLink>
        },
        // 条件渲染的菜单需要正确放置在数组中
        ...(user?.role === 'admin' ? [{
            key: 'archive-categories',
            icon: <FolderOutlined />,
            label: <NavLink to="/archives/categories">档案分类管理</NavLink>
        }] : [])
    ];

    return (
        <Sider theme="dark" collapsed={collapsed}>
            <div className="logo" style={{ padding: '20px', textAlign: 'center' }}>
                <h1 style={{ color: 'white', margin: 0 }}>医院审计系统</h1>
            </div>
            <Menu
                theme="dark"
                mode="inline"
                defaultSelectedKeys={['dashboard']}
                items={menuItems}  // 确保这里没有语法错误
            />
        </Sider>
    );
};

export default AppSider;