import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, DatePicker, message, Card } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import request from '../../api/request';

const { Option } = Select;
const { TextArea } = Input;

const ProjectFormPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();
  const { id } = useParams(); // 编辑模式下的项目ID
  const isEditMode = !!id;

  // 获取用户列表
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await request.get('/users');
        setUsers(response.data || []);
      } catch (error) {
        message.error('获取用户列表失败');
      }
    };
    fetchUsers();
  }, []);

  // 编辑模式下加载项目数据
  useEffect(() => {
    if (isEditMode) {
      const fetchProject = async () => {
        try {
          setLoading(true);
          const response = await request.get(`/projects/${id}`);
          if (response.data) {
            form.setFieldsValue({
              name: response.data.name,
              description: response.data.description,
              status: response.data.status,
              // 其他字段...
            });
          }
        } catch (error) {
          message.error('加载项目数据失败');
        } finally {
          setLoading(false);
        }
      };
      fetchProject();
    }
  }, [isEditMode, id, form]);

  // 提交表单
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (isEditMode) {
        await request.put(`/projects/${id}`, values);
        message.success('项目更新成功');
      } else {
        await request.post('/projects', values);
        message.success('项目创建成功');
      }

      navigate('/projects');
    } catch (error) {
      message.error('操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title={isEditMode ? '编辑项目' : '创建新项目'}>
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item name="name" label="项目名称" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="description" label="项目描述">
          <TextArea rows={4} />
        </Form.Item>
        <Form.Item name="status" label="项目状态" rules={[{ required: true }]}>
          <Select>
            <Option value="pending">未开始</Option>
            <Option value="progressing">进行中</Option>
            <Option value="paused">暂停</Option>
            <Option value="completed">已完成</Option>
          </Select>
        </Form.Item>
        {/* 其他表单字段... */}
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            {isEditMode ? '更新项目' : '创建项目'}
          </Button>
          <Button style={{ marginLeft: 16 }} onClick={() => navigate('/projects')}>
            取消
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default ProjectFormPage;