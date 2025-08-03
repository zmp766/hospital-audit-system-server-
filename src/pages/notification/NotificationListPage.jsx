import React, { useState, useEffect } from 'react';
import { Table, Button, message, Card, Badge } from 'antd';
import { BellOutlined, CheckCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import request from '../../api/request';

const NotificationListPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // 获取通知列表
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const response = await request.get('/notifications');
        if (response.data?.success) {
          setNotifications(response.data.data || []);
        } else {
          setNotifications([]);
          message.warning(response.data?.message || '未获取到通知数据');
        }
      } catch (error) {
        message.error(`获取通知失败: ${error.message || '未知错误'}`);
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  // 标记通知为已读
  const markAsRead = async (id) => {
    try {
      await request.put(`/notifications/${id}/read`);
      setNotifications(
        notifications.map(notification =>
          notification._id === id ? { ...notification, isRead: true } : notification
        )
      );
    } catch (error) {
      message.error('标记失败，请重试');
    }
  };

  // 标记所有通知为已读
  const markAllAsRead = async () => {
    try {
      await request.put('/notifications/read-all');
      setNotifications(
        notifications.map(notification => (
          { ...notification, isRead: true }
        ))
      );
      message.success('所有通知已标记为已读');
    } catch (error) {
      message.error('标记失败，请重试');
    }
  };

  // 删除通知
  const deleteNotification = async (id) => {
    try {
      await request.delete(`/notifications/${id}`);
      setNotifications(notifications.filter(notification => notification._id !== id));
      message.success('通知已删除');
    } catch (error) {
      message.error('删除失败，请重试');
    }
  };

  // 表格列配置
  const columns = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      render: (title, record) => (
        <Badge dot={!record.isRead}>
          <span>{title}</span>
        </Badge>
      ),
    },
    {
      title: '内容',
      dataIndex: 'content',
      key: 'content',
    },
    {
      title: '时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleString(),
    },
    {
      title: '状态',
      dataIndex: 'isRead',
      key: 'isRead',
      render: (isRead) => (
        isRead ? (
          <CheckCircleOutlined style={{ color: 'green' }} />
        ) : (
          <BellOutlined style={{ color: 'orange' }} />
        )
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <div>
          {!record.isRead && (
            <Button
              type="primary"
              size="small"
              onClick={() => markAsRead(record._id)}
              style={{ marginRight: 8 }}
            >
              标记已读
            </Button>
          )}
          <Button
            type="danger"
            size="small"
            onClick={() => deleteNotification(record._id)}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  return (
    <Card title="通知中心">
      <Button
        type="primary"
        style={{ marginBottom: 16 }}
        onClick={markAllAsRead}
        disabled={notifications.every(notification => notification.isRead)}
      >
        全部标记为已读
      </Button>
      <Table
        columns={columns}
        dataSource={notifications}
        loading={loading}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
        locale={{ emptyText: '暂无通知' }}
      />
    </Card>
  );
};

export default NotificationListPage;