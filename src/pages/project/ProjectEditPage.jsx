import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, message, Space, DatePicker, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import request from '../../api/request';
import moment from 'moment';
import './ProjectListPage.css';

const { Option } = Select;
const { TextArea } = Input;

const ProjectEditPage = () => {
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const { id } = useParams();

    // 项目状态选项
    const statusOptions = [
        { label: '未开始', value: 'pending' },
        { label: '进行中', value: 'progressing' },
        { label: '已完成', value: 'completed' },
        { label: '暂停', value: 'paused' }
    ];

    // 加载项目详情
    useEffect(() => {
        const fetchProjectDetail = async () => {
            try {
                setInitialLoading(true);
                const response = await request.get(`/projects/${id}`);
                const project = response.data;
                
                // 格式化日期为Moment对象
                const formattedDate = project.startDate ? moment(project.startDate) : null;
                
                // 设置表单初始值
                form.setFieldsValue({
                    name: project.name,
                    description: project.description,
                    status: project.status,
                    startDate: formattedDate
                });
            } catch (error) {
                console.error('获取项目详情失败:', error);
                message.error('加载项目数据失败，请重试');
                navigate('/projects');
            } finally {
                setInitialLoading(false);
            }
        };

        fetchProjectDetail();
    }, [id, form, navigate]);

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
                startDate: values.startDate ? values.startDate.format('YYYY-MM-DD') : null,
            };

            // 调用API更新项目
            await request.put(`/projects/${id}`, projectData);
            message.success('项目更新成功！');
            navigate('/projects');
        } catch (error) {
            console.error('项目更新失败:', error);
            message.error(error.message || '项目更新失败，请重试');
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return <div className="loading-container"><Spin size="large" tip="加载项目数据中..." /></div>;
    }

    return (
        <div className="project-create-container">
            <Card title="编辑审计项目" bordered={false} className="page-card">
                <Form
                    form={form}
                    layout="vertical"
                    className="create-form"
                >
                    {/* 表单字段与ProjectCreatePage相同 */}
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
                                更新项目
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

export default ProjectEditPage;