import React, { useState } from 'react';
import { Form, Input, Select, Button, Card, message, Space, DatePicker } from 'antd';
import { useNavigate } from 'react-router-dom';
import request from '../../api/request';
import './ProjectListPage.css'; // 复用列表页样式或创建专用样式文件

const { Option } = Select;
const { TextArea } = Input;

const ProjectCreatePage = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [form] = Form.useForm();

    // 项目状态选项
    const statusOptions = [
        { label: '未开始', value: 'pending' },
        { label: '进行中', value: 'progressing' },
        { label: '已完成', value: 'completed' },
        { label: '暂停', value: 'paused' }
    ];

    // 表单提交处理
    const handleSubmit = async () => {
        try {
            setLoading(true);
            const values = await form.validateFields();

            // 构造项目数据对象
            const projectData = {
                name: values.name,
                description: values.description,
                status: values.status,
                startDate: values.startDate?._d || null,
                // 可以根据需要添加更多字段
            };

            // 调用API创建项目
            await request.post('/projects', projectData);
            message.success('项目创建成功！');
            navigate('/projects'); // 跳转回项目列表页
        } catch (error) {
            console.error('项目创建失败:', error);
            message.error(error.message || '项目创建失败，请重试');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="project-create-container">
            <Card title="新增审计项目" bordered={false} className="page-card">
                <Form
                    form={form}
                    layout="vertical"
                    initialValues={{ status: 'pending' }}
                    className="create-form"
                >
                    <Form.Item
                        name="name"
                        label="项目名称"
                        rules={[{ required: true, message: '请输入项目名称' }, { max: 100, message: '名称不能超过100个字符' }]}
                    >
                        <Input placeholder="请输入审计项目名称" />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="项目描述"
                        rules={[{ required: true, message: '请输入项目描述' }]}
                    >
                        <TextArea rows={4} placeholder="请详细描述审计项目的目的、范围和预期成果" />
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label="项目状态"
                        rules={[{ required: true, message: '请选择项目状态' }]}
                    >
                        <Select placeholder="请选择项目状态">
                            {statusOptions.map(option => (
                                <Option key={option.value} value={option.value}>
                                    {option.label}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="startDate"
                        label="开始日期"
                        rules={[{ required: true, message: '请选择开始日期' }]}
                    >
                        <DatePicker placeholder="选择项目开始日期" style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item className="form-actions">
                        <Space size="middle">
                            <Button
                                type="primary"
                                onClick={handleSubmit}
                                loading={loading}
                                size="large"
                            >
                                保存项目
                            </Button>
                            <Button
                                onClick={() => navigate('/projects')}
                                size="large"
                            >
                                取消
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default ProjectCreatePage;