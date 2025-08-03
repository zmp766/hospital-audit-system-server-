// src/pages/user/UserListPage.jsx
import React, { useEffect, useState, useRef } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Row, Col, InputNumber, Checkbox, Popconfirm } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined, FilterOutlined, CloudSyncOutlined, DownloadOutlined, UploadOutlined, UserOutlined } from '@ant-design/icons';
import request from '../../api/request.js';
import './UserListPage.css';

const { Option } = Select;

const UserListPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    department: '',
    role: ''
  });
  const [filterVisible, setFilterVisible] = useState(false);
  const filterFormRef = useRef(null);

  // 获取用户列表
  useEffect(() => {
    fetchUsers();
  }, [pagination.current, pagination.pageSize, searchParams]);

  // 加载用户数据
  // 增强fetchUsers函数的调试信息和错误处理
  const fetchUsers = async () => {
    try {
      setLoading(true);
      console.log('请求用户数据:', {
        page: pagination.current,
        limit: pagination.pageSize,
        ...searchParams
      });
      
      const response = await request.get('/users', {
        params: {
          page: pagination.current,
          limit: pagination.pageSize,
          ...searchParams
        }
      });
  
      console.log('用户数据响应:', response);
      
      
      // ... existing code ...
      console.log('用户数据响应:', response);
      // 直接使用 response.data 作为用户数组
      const userData = response.data || [];
      const total = userData.length;

      // 检查响应数据
      if (!Array.isArray(userData)) {
        console.error('响应数据格式不正确:', response.data);
        message.error('获取用户数据格式错误');
        setUsers([]);
        setPagination(prev => ({...prev, total: 0}));
      } else {
        setUsers(userData);
        setPagination(prev => ({...prev, total: total}));
      }
// ... existing code ...
    } catch (err) {
      console.error('用户加载失败:', err);
      message.error('用户加载失败: ' + (err.message || '未知错误'));
      // 显示更具体的错误信息
      if (err.response) {
        message.error(`错误状态: ${err.response.status}, ${err.response.statusText}`);
      } else if (err.request) {
        message.error('无法连接到服务器，请检查网络');
      }
    } finally {
      setLoading(false);
    }
  };

  // 打开添加用户模态框
  const handleAddUser = () => {
    form.resetFields();
    setIsEditing(false);
    setCurrentUserId(null);
    setModalVisible(true);
  };

  // 打开编辑用户模态框
  const handleEditUser = (record) => {
    form.setFieldsValue({
      name: record.name,
      employeeId: record.employeeId,
      email: record.email,
      role: record.role || 'user',
      department: record.department,
      position: record.position || '',
      phone: record.phone || '',
      status: record.status !== false
    });
    setIsEditing(true);
    setCurrentUserId(record._id);
    setModalVisible(true);
  };

  // 查看用户详情
  const handleViewUser = (record) => {
    // 在实际应用中，这里可以导航到用户详情页
    message.info(`查看用户 ${record.name} 的详情`);
  };

  // 删除单个用户
  const handleDelete = async (id) => {
    try {
      await request.delete(`/users/${id}`);
      message.success('删除成功');
      fetchUsers();
    } catch (error) {
      message.error('删除失败: ' + (error.message || '未知错误'));
      console.error('删除用户失败:', error);
    }
  };

  // 批量删除用户
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的用户');
      return;
    }

    Modal.confirm({
      title: '批量删除确认',
      content: `确定要删除选中的 ${selectedRowKeys.length} 个用户吗？`,
      onOk: async () => {
        try {
          await request.delete('/users/batch', {
            data: { ids: selectedRowKeys }
          });
          message.success('批量删除成功');
          setSelectedRowKeys([]);
          fetchUsers();
        } catch (error) {
          message.error('批量删除失败: ' + (error.message || '未知错误'));
        }
      }
    });
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      await form.validateFields();
      const values = form.getFieldsValue();

      if (isEditing) {
        // 更新用户
        await request.put(`/users/${currentUserId}`, values);
        message.success('更新成功');
      } else {
        // 创建用户
        await request.post('/users', values);
        message.success('创建成功');
      }

      setModalVisible(false);
      fetchUsers();
    } catch (error) {
      console.error('提交表单失败:', error);
      message.error('操作失败: ' + (error.message || '未知错误'));
    }
  };

  // 搜索用户
  const handleSearch = (e) => {
    setSearchParams(prev => ({...prev, keyword: e.target.value}));
    setPagination(prev => ({...prev, current: 1}));
  };

  // 打开筛选面板
  const handleOpenFilter = () => {
    setFilterVisible(true);
    if (filterFormRef.current) {
      filterFormRef.current.setFieldsValue(searchParams);
    }
  };

  // 应用筛选
  const handleApplyFilter = (values) => {
    setSearchParams(values);
    setPagination(prev => ({...prev, current: 1}));
    setFilterVisible(false);
  };

  // 重置筛选
  const handleResetFilter = () => {
    setSearchParams({keyword: '', department: '', role: ''});
    setPagination(prev => ({...prev, current: 1}));
    if (filterFormRef.current) {
      filterFormRef.current.resetFields();
    }
    setFilterVisible(false);
  };

  // 刷新用户列表
  const handleRefresh = () => {
    fetchUsers();
  };

  // 表格列配置
  const columns = [
    {
      title: (
        <Checkbox
          checked={selectedRowKeys.length === users.length && users.length > 0}
          indeterminate={selectedRowKeys.length > 0 && selectedRowKeys.length < users.length}
          onChange={e => {
            if (e.target.checked) {
              setSelectedRowKeys(users.map(user => user._id));
            } else {
              setSelectedRowKeys([]);
            }
          }}
        />
      ),
      dataIndex: 'checkbox',
      key: 'checkbox',
      render: (_, record) => (
        <Checkbox
          checked={selectedRowKeys.includes(record._id)}
          onChange={e => {
            if (e.target.checked) {
              setSelectedRowKeys([...selectedRowKeys, record._id]);
            } else {
              setSelectedRowKeys(selectedRowKeys.filter(id => id !== record._id));
            }
          }}
        />
      ),
      width: 40
    },
    {
      title: 'ID',
      dataIndex: '_id',
      key: '_id',
      width: 80
    },
    {
      title: '用户名',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <div className="user-name-cell"
          onClick={() => handleViewUser(record)}>
          <UserOutlined className="user-icon" />
          <span className="link-text">{name}</span>
        </div>
      )
    },
    {
      title: '工号',
      dataIndex: 'employeeId',
      key: 'employeeId',
      width: 100
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email'
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department'
    },
    {
      title: '职位',
      dataIndex: 'position',
      key: 'position',
      render: position => position || '-'
    },
    {
      title: '电话',
      dataIndex: 'phone',
      key: 'phone',
      render: phone => phone || '-'
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      filters: [
        { text: '管理员', value: 'admin' },
        { text: '审计主管', value: 'auditDirector' },
        { text: '档案管理员', value: 'archiveManager' },
        { text: '普通用户', value: 'user' }
      ],
      onFilter: (value, record) => record.role === value,
      render: (role) => (
        <span className={`role-badge role-${role}`}>
          {role === 'admin' ? '管理员' : 
           role === 'auditDirector' ? '审计主管' : 
           role === 'archiveManager' ? '档案管理员' : '普通用户'}
        </span>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <span className={`status-badge ${status ? 'status-active' : 'status-inactive'}`}>
          {status ? '启用' : '禁用'}
        </span>
      )
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      width: 120,
      render: (_, record) => (
        <div className="action-buttons">
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditUser(record)}
            style={{ marginRight: 8 }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个用户吗？"
            onConfirm={() => handleDelete(record._id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="danger"
              size="small"
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </div>
      )
    }
  ];

  return (
    <div className="user-list-page">
      <div className="page-header">
        <h1>用户管理</h1>
      </div>

      <div className="toolbar">
        <Row gutter={[16, 16]} align="middle">
          <Col flex="auto">
            <div className="search-box">
              <Input
                placeholder="搜索用户名、工号或邮箱..."
                prefix={<SearchOutlined />}
                onChange={handleSearch}
                value={searchParams.keyword}
              />
              <Button
                icon={<FilterOutlined />}
                onClick={handleOpenFilter}
                className="filter-button"
              >
                筛选
              </Button>
            </div>
          </Col>
          <Col>
            <Button
              icon={<CloudSyncOutlined />}
              onClick={handleRefresh}
              className="refresh-button"
            >
              刷新
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddUser}
              style={{ marginLeft: 8 }}
            >
              添加用户
            </Button>
            {selectedRowKeys.length > 0 && (
              <Button
                type="danger"
                icon={<DeleteOutlined />}
                onClick={handleBatchDelete}
                style={{ marginLeft: 8 }}
              >
                批量删除 ({selectedRowKeys.length})
              </Button>
            )}
          </Col>
        </Row>
      </div>

      // 在表格组件中添加调试信息
      <Table
        columns={columns}
        dataSource={users}
        loading={loading}
        rowKey="_id"
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条记录`,
          pageSizeOptions: ['5', '10', '20', '50'],
          onChange: (current, pageSize) => {
            setPagination({
              ...pagination,
              current,
              pageSize
            });
          }
        }}
        rowSelection={false}
        scroll={{ x: 'max-content' }}
        className="user-table"
        locale={{
          emptyText: '暂无用户数据。请检查服务器连接或尝试添加用户。'
        }}
        // 添加调试用的表格空状态自定义内容
        footer={() => (
          <div style={{ textAlign: 'center', padding: 16 }}>
            <p>调试信息: 当前页码 {pagination.current}, 每页 {pagination.pageSize} 条, 共 {pagination.total} 条</p>
            {users.length === 0 && (
              <Button type="primary" onClick={handleAddUser} style={{ marginTop: 8 }}>
                添加第一个用户
              </Button>
            )}
          </div>
        )}
      />

      {/* 添加/编辑用户模态框 */}
      <Modal
        title={isEditing ? '编辑用户' : '添加用户'}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ role: 'user', status: true }}
        >
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <Form.Item
                name="name"
                label="用户名"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="employeeId"
                label="工号"
                rules={[
                  { required: true, message: '请输入工号' },
                  { pattern: /^[A-Za-z0-9]+$/, message: '工号只能包含字母和数字' },
                ]}
              >
                <Input disabled={isEditing} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="email"
                label="邮箱"
                rules={[
                  { required: true, message: '请输入邮箱' },
                  { type: 'email', message: '请输入有效的邮箱地址' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="password"
                label={isEditing ? "新密码 (选填)" : "密码"}
                rules={isEditing ? [
                  { min: 6, message: '密码长度不能少于 6 位' }
                ] : [
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码长度不能少于 6 位' },
                ]}
                hidden={isEditing && false}
              >
                <Input.Password />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="role"
                label="角色"
                rules={[{ required: true, message: '请选择角色' }]}
              >
                <Select>
                  <Option value="user">普通用户</Option>
                  <Option value="auditDirector">审计主管</Option>
                  <Option value="archiveManager">档案管理员</Option>
                  <Option value="admin">管理员</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="department"
                label="部门"
                rules={[{ required: true, message: '请添加部门' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="position"
                label="职位"
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="phone"
                label="电话"
                rules={[
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' }
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="status"
                label="状态"
                valuePropName="checked"
              >
                <Checkbox>启用</Checkbox>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 筛选模态框 */}
      <Modal
        title="筛选用户"
        visible={filterVisible}
        onCancel={() => setFilterVisible(false)}
        footer={[
          <Button key="reset" onClick={handleResetFilter}>重置</Button>,
          <Button key="apply" type="primary" onClick={() => {
            if (filterFormRef.current) {
              filterFormRef.current.validateFields().then(values => {
                handleApplyFilter(values);
              });
            }
          }}>应用</Button>
        ]}
        width={500}
      >
        <Form
          ref={filterFormRef}
          layout="vertical"
          initialValues={searchParams}
        >
          <Form.Item
            name="keyword"
            label="关键词"
          >
            <Input placeholder="用户名、工号或邮箱" />
          </Form.Item>
          <Form.Item
            name="department"
            label="部门"
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="role"
            label="角色"
          >
            <Select allowClear placeholder="请选择角色">
              <Option value="user">普通用户</Option>
              <Option value="auditDirector">审计主管</Option>
              <Option value="archiveManager">档案管理员</Option>
              <Option value="admin">管理员</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserListPage;
