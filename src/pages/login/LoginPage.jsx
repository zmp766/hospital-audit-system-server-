import React, { useEffect, useState } from 'react';
import { Form, Input, Button, message, Alert } from 'antd';
import { login } from '../../utils/auth';
import './LoginPage.css';

const LoginPage = ({ onLoginSuccess }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    // 开发环境自动填充
    useEffect(() => {
        if (process.env.NODE_ENV === 'development') {
            form.setFieldsValue({
                employeeId: 'ZN00001',
                password: 'Admin123!'
            });
        }
    }, [form]);

    const handleSubmit = async (values) => {
        setLoading(true);
        setErrorMsg('');
        try {
            await login(values.employeeId, values.password);
            message.success('登录成功，正在跳转...');
            window.location.href = '/dashboard';
        } catch (error) {
            console.error('登录错误:', error);
            setErrorMsg(error.message);
            message.error('登录失败');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-form">
                <h2>审计项目管理系统</h2>

                {errorMsg && (
                    <Alert
                        message="登录失败"
                        description={errorMsg}
                        type="error"
                        showIcon
                        style={{ marginBottom: 16 }}
                    />
                )}

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    onFinishFailed={() => message.warning('请完善表单信息')}
                >
                    <Form.Item
                        name="employeeId"
                        label="工号"
                        rules={[
                            { required: true, message: '请输入工号' },
                            { pattern: /^[A-Za-z0-9]+$/, message: '工号只能包含字母和数字' }
                        ]}
                    >
                        <Input placeholder="请输入工号" disabled={loading} />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        label="密码"
                        rules={[
                            { required: true, message: '请输入密码' },
                            { min: 6, message: '密码长度不能少于6位' }
                        ]}
                    >
                        <Input.Password placeholder="请输入密码" disabled={loading} />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            size="large"
                            loading={loading}
                            block
                        >
                            登录
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    );
};

export default LoginPage;