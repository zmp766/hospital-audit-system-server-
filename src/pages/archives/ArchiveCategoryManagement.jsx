import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Checkbox, message, Typography, Divider, TreeSelect } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import {
  getArchiveCategories,
  createArchiveCategory,
  updateArchiveCategory,
  deleteArchiveCategory
} from '../../api/archiveCategoryApi';
// 修复：使用默认导入（根据实际导出方式调整）
import useAuth from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;
const { TextArea } = Input;

const ArchiveCategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  // 修复：直接使用默认导入的Hook
  const { user } = useAuth();
  const navigate = useNavigate();

  // 检查是否有权限访问此页面
  useEffect(() => {
    console.log('当前用户角色：', user.role);
    if (!['admin', 'archiveManager'].includes(user?.role)) {
      message.error('您没有权限访问此页面');
      navigate('/archives');
    }
  }, [user, navigate]);

  // 加载分类列表
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await getArchiveCategories();
      setCategories(data);
    } catch (error) {
      message.error('加载分类失败：' + (error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (['admin', 'archiveManager'].includes(user?.role)) {
      fetchCategories();
    }
  }, [user]);

  // 打开新增/编辑模态框
  const openModal = (category = null) => {
    setEditingId(category?._id || null);
    form.setFieldsValue({
      name: category?.name || '',
      description: category?.description || '',
      parentId: category?.parentId || '',
      isImportant: category?.isImportant || false
    });
    setModalVisible(true);
  };

  // 提交表单（新增或编辑）
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const categoryData = {
        name: values.name,
        description: values.description,
        parentId: values.parentId || null,
        isImportant: values.isImportant
      };

      if (editingId) {
        // 编辑分类
        await updateArchiveCategory(editingId, categoryData);
        message.success('分类更新更新成功');
      } else {
        // 新增分类
        await createArchiveCategory(categoryData);
        message.success('分类创建成功');
      }

      setModalVisible(false);
      fetchCategories();
    } catch (error) {
      if (error.name !== 'ValidateError') {
        message.error('操作失败：' + (error.message || '未知错误'));
      }
    }
  };

  // 删除分类
  const handleDelete = async (id, name) => {
    if (!window.confirm(`确定要删除分类"${name}"吗？删除后该分类下的档案将变为未分类状态。`)) {
      return;
    }

    try {
      await deleteArchiveCategory(id);
      message.success('分类删除删除成功');
      fetchCategories();
    } catch (error) {
      message.error('删除失败：' + (error.message || '未知错误'));
    }
  };

  // 构建树形结构数据（用于TreeSelect）
  const buildTreeData = (categories, parentId = null) => {
    return categories
        .filter(category => category.parentId === parentId)
        .map(category => ({
          title: category.name,
          value: category._id,
          key: category._id,
          children: buildTreeData(categories, category._id)
        }));
  };

  const treeData = buildTreeData(categories);

  // 表格列定义
  const columns = [
    {
      title: '分类名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '父分类',
      dataIndex: 'parentId',
      key: 'parent',
      render: (parentId) => {
        if (!parentId) return '顶级分类';
        const parent = categories.find(cat => cat._id === parentId);
        return parent?.name || '未知分类';
      },
    },
    {
      title: '是否重要档案',
      dataIndex: 'isImportant',
      key: 'isImportant',
      render: (isImportant) => (
          isImportant ? <span style={{ color: 'red' }}>是（需处长审批）</span> : '否'
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (time) => new Date(time).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
          <Space size="middle">
            <Button
                icon={<EditOutlined />}
                size="small"
                onClick={() => openModal(record)}
            >
              编辑
            </Button>
            <Button
                icon={<DeleteOutlined />}
                size="small"
                danger
                onClick={() => handleDelete(record._id, record.name)}
            >
              删除
            </Button>
          </Space>
      ),
    },
  ];

  return (
      <div className="archive-category-management">
        <div className="page-header" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4}>档案分类管理</Title>
          <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => openModal()}
          >
            新增分类
          </Button>
        </div>

        <Divider />

        <Table
            columns={columns}
            dataSource={categories}
            rowKey="_id"
            loading={loading}
            pagination={{ pageSize: 10 }}
        />

        {/* 新增/编辑分类模态框 */}
        <Modal
            title={editingId ? '编辑档案分类' : '新增档案分类'}
            visible={modalVisible}
            onCancel={() => setModalVisible(false)}
            onOk={handleSubmit}
            maskClosable={false}
            width={600}
        >
          <Form
              form={form}
              layout="vertical"
          >
            <Form.Item
                name="name"
                label="分类名称"
                rules={[
                  { required: true, message: '请输入分类名称' },
                  { max: 50, message: '分类名称不能超过50个字符' }
                ]}
            >
              <Input placeholder="请输入分类名称" />
            </Form.Item>

            <Form.Item
                name="parentId"
                label="父分类"
            >
              <TreeSelect
                  placeholder="选择父分类（可选，不选为顶级分类）"
                  treeData={treeData}
                  allowClear
                  showSearch
                  treeNodeFilterProp="title"
              />
            </Form.Item>

            <Form.Item
                name="isImportant"
                label="重要档案"
                valuePropName="checked"
            >
              <Checkbox>
                是（调阅此类档案需审计处长审批）
              </Checkbox>
            </Form.Item>

            <Form.Item
                name="description"
                label="分类描述"
                rules={[
                  { max: 500, message: '描述不能超过500个字符' }
                ]}
            >
              <TextArea rows={4} placeholder="请输入分类描述（可选）" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
  );
};

export default ArchiveCategoryManagement;

