// src/pages/user/UserDetailPage.jsx
import React, { useEffect, useState } from 'react';
import { Card, Descriptions, Button, message, Divider } from 'antd';
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import request from '../../api/request.js';

const UserDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserDetail();
  }, [id]);

  const fetchUserDetail = async () => {
    try {
      setLoading(true);
      const response = await request.get(`/users/${id}`);
      setUser(response.data || null);
    } catch (error) {
      message.error('获取用户详情失败');
      console.error('获取用户详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/users/edit/${id}`);
  };

  const handleBack = () => {
    navigate('/users');
  };

  if (loading) {
    return <div className="loading-container">加载中...</div>;
  }

  if (!user) {
    return (
      <div className="user-detail-page">
        <div className="page-header">
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>返回列表</Button>
          <h1>用户详情</h1>
        </div>
        <Card title="用户信息">
          <p>未找到用户信息</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="user-detail-page">
      <div className="page-header">
        <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>返回列表</Button>
        <h1>用户详情</h1>
        <Button
          type="primary"
          icon={<EditOutlined />}
          onClick={handleEdit}
          style={{ marginLeft: 'auto' }}
        >
          编辑用户
        </Button>
      </div>

      <Card title="基本信息" className="detail-card">
        <Descriptions column={2} title="用户基本信息" bordered>
          <Descriptions.Item label="ID">{user._id}</Descriptions.Item>
          <Descriptions.Item label="用户名">{user.name}</Descriptions.Item>
          <Descriptions.Item label="工号">{user.employeeId}</Descriptions.Item>
          <Descriptions.Item label="邮箱">{user.email}</Descriptions.Item>
          <Descriptions.Item label="部门">{user.department}</Descriptions.Item>
          <Descriptions.Item label="职位">{user.position || '-'}</Descriptions.Item>
          <Descriptions.Item label="电话">{user.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="角色">
            {user.role === 'admin' ? '管理员' : 
             user.role === 'auditDirector' ? '审计主管' : 
             user.role === 'archiveManager' ? '档案管理员' : '普通用户'}
          </Descriptions.Item>
          <Descriptions.Item label="状态">{user.status ? '启用' : '禁用'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Divider orientation="left">其他信息</Divider>

      <Card title="系统信息" className="detail-card">
        <Descriptions column={2} bordered>
          <Descriptions.Item label="创建时间">
            {user.createdAt ? new Date(user.createdAt).toLocaleString() : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="更新时间">
            {user.updatedAt ? new Date(user.updatedAt).toLocaleString() : '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};

export default UserDetailPage;