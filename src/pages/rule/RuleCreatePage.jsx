import React from 'react';
import { Form, Input, Select, InputNumber, Switch, Button, message } from 'antd';
import { createAuditRule } from '../../api/ruleApi';

const { Option } = Select;

const RuleCreatePage = () => {
  const [form] = Form.useForm();

  const onFinish = async (values) => {
    try {
      // 确保数据格式正确
      const ruleData = {
        name: values.name,
        category: values.category,
        description: values.description,
        threshold: Number(values.threshold), // 确保是数字类型
        unit: values.unit,
        isActive: values.isActive !== undefined ? values.isActive : true
      };

      await createAuditRule(ruleData);
      message.success('规则创建成功');
      form.resetFields();
    } catch (error) {
      message.error(`规则创建失败: ${error.message || '未知错误'}`);
      console.error('Rule creation error:', error);
    }
  };

  return (
    <div className="rule-create-page">
      <h1>创建审计规则</h1>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ isActive: true }}
      >
        <Form.Item
          name="name"
          label="规则名称"
          rules={[{ required: true, message: '请输入规则名称' }]}
        >
          <Input placeholder="请输入规则名称" />
        </Form.Item>

        <Form.Item
          name="category"
          label="规则类别"
          rules={[{ required: true, message: '请选择规则类别' }]}
        >
          <Select placeholder="请选择规则类别">
            <Option value="药品采购">药品采购</Option>
            <Option value="设备管理">设备管理</Option>
            <Option value="财务收支">财务收支</Option>
            <Option value="其他">其他</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="description"
          label="规则描述"
          rules={[{ required: true, message: '请输入规则描述' }]}
        >
          <Input.TextArea placeholder="请输入规则描述" />
        </Form.Item>

        <Form.Item
          name="threshold"
          label="阈值"
          rules={[{ required: true, message: '请设置阈值' }]}
        >
          <InputNumber placeholder="请设置阈值" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="unit"
          label="单位"
          rules={[{ required: true, message: '请设置单位' }]}
        >
          <Input placeholder="请输入单位（如元、年、%）" />
        </Form.Item>

        <Form.Item name="isActive" label="启用状态">
          <Switch />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">
            提交
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};





export default RuleCreatePage;