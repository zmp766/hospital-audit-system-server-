import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import request from '../../api/request';
import { useNavigate } from 'react-router-dom';


const { Option } = Select;

const RuleListPage = () => {
    const [rules, setRules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [isEditing, setIsEditing] = useState(false);
    const [currentRuleId, setCurrentRuleId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRules = async () => {
            try {

                const response = await request.get('/rules');
                setLoading(true);
                // 2. 处理后端数据结构（关键修复）
                // 后端数据通常在response.data中，根据实际结构调整
                const ruleData = response.data || [];

                // 3. 验证数据格式
                if (!Array.isArray(ruleData)) {
                    throw new Error('项目数据格式错误，预期为数组');
                }

                setRules(ruleData);

            } catch (err) {

                message.error('项目加载失败');
            } finally {
                setLoading(false);
            }
        };


        fetchRules();
    }, []);

    const columns = [
        {
            title: 'ID',
            dataIndex: '_id',  // 修改为后端实际返回的ID字段名，通常MongoDB使用'_id'
            key: 'id',
            width: 80,  // 添加固定宽度确保显示
        },
        {
            title: '规则名称',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '规则类型',
            dataIndex: 'category',
            key: 'category',
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => <span>{status === 'active' ? '启用' : '禁用'}</span>,
        },
        {
            title: '操作',
            key: 'actions',
            render: (_, record) => (
                <div>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        style={{ marginRight: 8 }}
                    >
                        编辑
                    </Button>
                    <Button type="link" icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)}>
                        删除
                    </Button>
                </div>
            ),
        },
    ];

    const handleEdit = (record) => {
        form.setFieldsValue({
            name: record.name,
            type: record.type,
            status: record.status,
            description: record.description,
        });
        setCurrentRuleId(record.id);
        setIsEditing(true);
        setModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            await request.delete(`/rules/${id}`);
            setRules(rules.filter((rule) => rule.id !== id));
            message.success('删除成功');
        } catch (error) {
            console.error('删除规则失败:', error);
            message.error('删除失败');
        }
    };

    const handleAdd = () => {
        navigate('/rules/new');
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            if (isEditing) {
                await request.put(`/rules/${currentRuleId}`, values);
                const updatedRules = rules.map((rule) =>
                    rule.id === currentRuleId ? { ...rule, ...values } : rule
                );
                setRules(updatedRules);
                message.success('更新成功');
            } else {
                const newRule = await request.post('/rules', values);
                setRules([...rules, newRule]);
                message.success('创建成功');
            }
            setModalVisible(false);
        } catch (error) {
            console.error('提交表单失败:', error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">审计规则管理</h2>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    添加规则
                </Button>
            </div>
            <Table dataSource={rules} columns={columns} loading={loading} rowKey="id" />
            <Modal
                title={isEditing ? '编辑规则' : '添加规则'}
                visible={modalVisible}
                onCancel={() => setModalVisible(false)}
                onOk={handleSubmit}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="name"
                        label="规则名称"
                        rules={[{ required: true, message: '请输入规则名称' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="type"
                        label="规则类型"
                        rules={[{ required: true, message: '请选择规则类型' }]}
                    >
                        <Select placeholder="请选择规则类型">
                            <Option value="financial">财务审计</Option>
                            <Option value="compliance">合规审计</Option>
                            <Option value="operational">运营审计</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="status"
                        label="状态"
                        rules={[{ required: true, message: '请选择状态' }]}
                    >
                        <Select placeholder="请选择状态">
                            <Option value="active">启用</Option>
                            <Option value="inactive">禁用</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="description" label="规则描述">
                        <Input.TextArea rows={4} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default RuleListPage;