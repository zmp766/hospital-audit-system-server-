// src/components/layout/Header.jsx
import React, {useEffect} from 'react';
import { MenuUnfoldOutlined, MenuFoldOutlined, UserOutlined } from '@ant-design/icons';
import { Layout, Dropdown, Menu, Button } from 'antd';
import { useAuth } from '../../context/AuthContext'; // 导入 useAuth
import './Header.css';

const { Header } = Layout;

const AppHeader = ({ collapsed, onCollapse }) => {
    const { user, logout } = useAuth(); // 从 context 获取用户信息和 logout 方法
    // 打印 user 确认是否更新（调试用）
    useEffect(() => {console.log('当前用户信息:', user);

        },
        [user]); // 仅当 user 变化时执行
    const menu = (
        <Menu>
            <Menu.Item key="profile">
                <UserOutlined /> 个人信息
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item key="logout" onClick={logout}>
                退出登录
            </Menu.Item>
        </Menu>
    );

    return (
        <Header className="app-header">
            <div className="header-left">
                {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
                    className: 'trigger',
                    onClick: onCollapse,
                })}
            </div>
            <div className="header-right">
                <Dropdown overlay={menu} trigger={['click']}>
                    <Button type="text" icon={<UserOutlined />} className="ant-dropdown-link">
                        {user?.email || '未登录'}
                    </Button>
                </Dropdown>
            </div>
        </Header>
    );
};

export default AppHeader;