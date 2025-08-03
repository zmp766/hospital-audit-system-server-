import React, { useState, useEffect } from 'react';
// import axios from 'axios';  // 删除这行
import { Button, Form, Input, Select, Upload, message, Card, Spin, Checkbox, Progress, Space, Radio } from 'antd';
import { UploadOutlined, FolderOpenOutlined, DeleteOutlined, SyncOutlined, EditOutlined } from '@ant-design/icons'
import request from '../../api/request'; // 替换直接的axios导入
// 删除独立的axios实例创建代码

const { Option } = Select;
const { TextArea } = Input;

const ArchiveUploadPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState({
    categories: false,
    archives: false,
    submit: false
  });
  const [categories, setCategories] = useState([]);
  const [archives, setArchives] = useState([]); // 存储档案列表用于下拉选择
  const [fileList, setFileList] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [operationType, setOperationType] = useState('new'); // new: 新增, update: 更新

  // 递归渲染分类选项（支持多级分类）
  const renderCategoryOptions = (categories, level = 0) => {
    if (!Array.isArray(categories)) return null;

    return categories.map((category) => {
      if (!category || typeof category !== 'object' || !category._id || !category.name) {
        return null; // 过滤无效分类数据
      }

      // 多级分类前缀（视觉区分层级）
      const prefix = level > 0 ? '├' + '─'.repeat(level) + ' ' : '';
      return (
          <React.Fragment key={category._id}>
            <Option value={category._id}>{prefix}{category.name}</Option>
            {Array.isArray(category.children) && renderCategoryOptions(category.children, level + 1)}
          </React.Fragment>
      );
    });
  };

  // 获取档案分类列表
  const fetchCategories = async () => {
    console.log('开始获取档案分类列表');
    try {
      setLoading(prev => ({ ...prev, categories: true }));
      setError('');

      const response = await request.get('/archive-categories');

      // 处理不同格式的响应数据
      let categoryData = [];
      if (response.data?.success && Array.isArray(response.data.data)) {
        categoryData = response.data.data;
      } else if (Array.isArray(response.data)) {
        categoryData = response.data;
      } else {
        throw new Error('分类数据格式不正确，预期为数组');
      }

      setCategories(categoryData);
      console.log('分类数据加载成功，共', categoryData.length, '条');
    } catch (err) {
      console.error('获取分类失败:', err.message);
      setError(`加载分类失败: ${err.message}`);
      setCategories([]);
    } finally {
      setLoading(prev => ({ ...prev, categories: false }));
    }
  };

  // 获取档案列表（用于更新时选择）
  const fetchArchives = async () => {
    console.log('开始获取档案列表');
    try {
      setLoading(prev => ({ ...prev, archives: true }));
  
      const response = await request.get('/archives');
  
      if (response.data?.success && Array.isArray(response.data.data)) {
        setArchives(response.data.data);
        console.log('档案列表加载成功，共', response.data.data.length, '条');
      } else {
        message.warning('未获取到档案数据');
        setArchives([]);
      }
    } catch (err) {
      console.error('获取档案列表失败:', err.message);
      message.error('加载档案列表失败，请重试');
      setArchives([]);
    } finally {
      setLoading(prev => ({ ...prev, archives: false }));
    }
  };

  // 组件挂载时加载初始数据
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories();
      fetchArchives(); // 同时加载档案列表
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // 当选择档案变化时，加载档案详情到表单
  const handleArchiveChange = async (archiveId) => {
    if (!archiveId) return;

    try {
      const response = await request.get(`/archives/${archiveId}`);
      if (response.data?.success && response.data.data) {
        const archive = response.data.data;
        // 填充表单数据
        form.setFieldsValue({
          name: archive.name,
          categoryId: archive.categoryId?._id || archive.categoryId,
          description: archive.description,
          isImportant: archive.isImportant
        });
        // 清空文件列表（更新时重新上传文件）
        setFileList([]);
      }
    } catch (err) {
      console.error('获取档案详情失败:', err);
      message.error('无法加载档案详情');
    }
  };

  // 文件上传变化处理
  const handleFileChange = ({ fileList: newFileList }) => {
    // 过滤掉错误状态和已移除的文件，并确保保留原始文件对象
    const validFiles = newFileList
        .filter(file => file.status !== 'error' && file.status !== 'removed')
        .map(file => ({
          ...file,
          originFileObj: file.originFileObj || file.file // 兼容不同版本Upload组件
        }));
    setFileList(validFiles);
  };

  // 移除文件
  const handleRemoveFile = (file) => {
    setFileList(fileList.filter(f => f.uid !== file.uid));
  };

  // 验证文件大小和类型
  const validateFile = (file) => {
    const maxSize = 50 * 1024 * 1024; // 50MB
    const acceptTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'application/zip'
    ];

    // 处理不同浏览器可能返回的MIME类型差异
    const fileType = file.type || '';
    const fileName = file.name || '';
    const fileExt = fileName.split('.').pop().toLowerCase();
    const extMap = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      zip: 'application/zip'
    };

    // 双重验证：MIME类型或文件后缀
    const isTypeValid = acceptTypes.includes(fileType) || acceptTypes.includes(extMap[fileExt]);

    if (file.size > maxSize) {
      message.error(`文件${fileName}过大，最大支持50MB`);
      return false;
    }

    if (!isTypeValid) {
      message.error(`文件${fileName}类型不支持，请上传PDF、文档、表格、图片或ZIP`);
      return false;
    }

    return true;
  };

  // 表单提交处理（同时支持新增和更新）
  const handleSubmit = async () => {
    try {
      setLoading(prev => ({ ...prev, submit: true }));
      setUploadProgress(0); // 重置进度

      // 1. 验证表单字段
      const values = await form.validateFields();

      // 2. 验证文件存在性
      if (fileList.length === 0) {
        message.error('请至少上传一个文件');
        setLoading(prev => ({ ...prev, submit: false }));
        return;
      }

      // 3. 验证文件有效性（确保包含原始文件对象）
      const hasInvalidFile = fileList.some(file => !file.originFileObj);
      if (hasInvalidFile) {
        message.error('文件格式错误，请重新选择文件');
        setLoading(prev => ({ ...prev, submit: false }));
        return;
      }

      // 4. 验证文件大小和类型
      if (!fileList.every(file => validateFile(file.originFileObj))) {
        setLoading(prev => ({ ...prev, submit: false }));
        return;
      }

      // 5. 构建FormData
      const formData = new FormData();
      const name = values.name.trim();
      formData.append('name', name);
      formData.append('categoryId', values.categoryId);
      formData.append('description', (values.description || '').trim());
      formData.append('isImportant', values.isImportant); // 直接传递布尔值

      // 6. 添加文件（显式指定文件名，兼容后端解析）
      fileList.forEach((file, index) => {
        formData.append('file', file.originFileObj, file.name || `file-${index}`);
      });

      // 7. 提交数据（区分新增和更新）
      let response;
      if (operationType === 'new') {
        // 新增档案
        response = await request.post('/archives', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
              setUploadProgress(percent);
            }
          }
        });
      } else {
        // 更新档案（需要档案ID）
        const archiveId = values.archiveId;
        response = await request.put(`/archives/${archiveId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
              setUploadProgress(percent);
            }
          }
        });
      }

      if (response.data?.success) {
        message.success(operationType === 'new' ? '档案上传成功！' : '档案更新成功！');
        form.resetFields(); // 重置表单
        setFileList([]); // 清空文件列表
        setUploadProgress(0); // 重置进度
        // 刷新档案列表（如果是更新操作）
        if (operationType === 'update') {
          fetchArchives();
        }
      } else {
        message.error(response.data?.message || '操作失败，请重试');
      }
    } catch (err) {
      console.error('提交失败:', err);
      // 错误信息已经在request.js的响应拦截器中处理
      // 这里可以根据需要添加额外的错误处理逻辑
    } finally {
      setLoading(prev => ({ ...prev, submit: false }));
    }
  };

  // 切换操作类型（新增/更新）
  const handleOperationTypeChange = (e) => {
    const type = e.target.value;
    setOperationType(type);
    form.resetFields();
    setFileList([]);
    setUploadProgress(0);
  };

  return (
      <div className="archive-upload-page" style={{
        maxWidth: 800,
        margin: '0 auto',
        padding: '20px',
        minHeight: 'calc(100vh - 40px)'
      }}>
        <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span>{operationType === 'new' ? '档案上传' : '档案更新'}</span>
                <Radio.Group
                    value={operationType}
                    onChange={handleOperationTypeChange}
                    style={{ marginLeft: 'auto' }}
                >
                  <Radio.Button value="new">新增档案</Radio.Button>
                  <Radio.Button value="update">更新档案</Radio.Button>
                </Radio.Group>
              </div>
            }
            bordered={false}
            style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' }}
        >
          {error && (
              <div style={{
                color: '#f5222d',
                marginBottom: 16,
                padding: '8px 12px',
                backgroundColor: '#fff1f0',
                borderRadius: 4,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{error}</span>
                <Button
                    icon={<SyncOutlined />}
                    size="small"
                    onClick={fetchCategories}
                    loading={loading.categories}
                >
                  重试
                </Button>
              </div>
          )}

          {/* 上传进度条 */}
          {uploadProgress > 0 && (
              <Progress
                  percent={uploadProgress}
                  status={uploadProgress === 100 ? "success" : "active"}
                  strokeColor="#1890ff"
                  style={{ marginBottom: 16 }}
                  showInfo
              />
          )}

          <Form
              form={form}
              layout="vertical"
              initialValues={{ isImportant: false, archiveId: '' }}
              scrollToFirstError
          >
            {/* 更新操作时显示档案选择下拉 */}
            {operationType === 'update' && (
                <Form.Item
                    name="archiveId"
                    label="选择需要更新的档案"
                    rules={[{ required: true, message: '请选择档案' }]}
                >
                  {loading.archives ? (
                      <Spin size="small" tip="加载档案中..." />
                  ) : archives.length > 0 ? (
                      <Select
                          placeholder="请选择需要更新的档案"
                          style={{ width: '100%' }}
                          showSearch
                          optionFilterProp="children"
                          filterOption={(input, option) =>
                              (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                          }
                          onChange={handleArchiveChange}
                      >
                        {archives.map(archive => (
                            <Option key={archive._id} value={archive._id}>
                              {archive.name}（{archive.originalName || '无原始名称'}）
                            </Option>
                        ))}
                      </Select>
                  ) : (
                      <div style={{ color: '#faad14', padding: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>暂无档案数据，请先上传档案</span>
                        <Button
                            icon={<SyncOutlined />}
                            size="small"
                            onClick={fetchArchives}
                            loading={loading.archives}
                        >
                          刷新
                        </Button>
                      </div>
                  )}
                </Form.Item>
            )}

            <Form.Item
                name="name"
                label="档案标题"
                rules={[
                  { required: true, message: '请输入档案标题' },
                  { max: 100, message: '标题不能超过100个字符' },
                  { whitespace: true, message: '标题不能全为空格' }
                ]}
            >
              <Input placeholder="请输入档案标题" maxLength={100} />
            </Form.Item>

            <Form.Item
                name="categoryId"
                label="档案分类"
                rules={[{ required: true, message: '请选择档案分类' }]}
            >
              {loading.categories ? (
                  <Spin size="small" tip="加载分类中..." />
              ) : categories.length > 0 ? (
                  <Select
                      placeholder="请选择档案分类"
                      style={{ width: '100%' }}
                      showSearch
                      optionFilterProp="children"
                      filterOption={(input, option) =>
                          (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                  >
                    {renderCategoryOptions(categories)}
                  </Select>
              ) : (
                  <div style={{ color: '#faad14', padding: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>暂无分类数据，请先创建分类</span>
                    <Button
                        icon={<SyncOutlined />}
                        size="small"
                        onClick={fetchCategories}
                        loading={loading.categories}
                    >
                      刷新
                    </Button>
                  </div>
              )}
            </Form.Item>

            <Form.Item
                name="description"
                label="档案描述"
                rules={[{ max: 500, message: '描述不能超过500个字符' }]}
            >
              <TextArea
                  rows={4}
                  placeholder="请输入档案描述（可选）"
                  maxLength={500}
                  showCount
              />
            </Form.Item>

            <Form.Item
                name="isImportant"
                label="重要档案"
                valuePropName="checked"
            >
              <Checkbox>
                标记为重要档案（将需要审计处长审批）
              </Checkbox>
            </Form.Item>

            <Form.Item
                name="files"
                label="上传文件"
                rules={[{ required: true, message: '请至少上传一个文件' }]}
                extra="支持PDF、Word、Excel、图片、ZIP格式，单个文件不超过50MB"
            >
              <Upload
                  fileList={fileList}
                  onChange={handleFileChange}
                  onRemove={handleRemoveFile}
                  beforeUpload={(file) => {
                    // 预验证文件
                    if (!validateFile(file)) {
                      return false;
                    }
                    // 阻止自动上传，由表单提交统一处理
                    return false;
                  }}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.zip"
                  listType="text"
                  disabled={loading.submit}
                  itemRender={(originNode, file) => (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {originNode}
                        {!loading.submit && (
                            <Button
                                icon={<DeleteOutlined />}
                                size="small"
                                type="text"
                                danger
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveFile(file);
                                }}
                            />
                        )}
                      </div>
                  )}
              >
                <Button
                    icon={<UploadOutlined />}
                    disabled={loading.submit}
                >
                  点击选择文件
                </Button>
              </Upload>
            </Form.Item>

            <Form.Item>
              <Space direction="horizontal" style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button
                    type="default"
                    onClick={() => {
                      form.resetFields();
                      setFileList([]);
                      setUploadProgress(0);
                    }}
                    disabled={loading.submit}
                >
                  重置
                </Button>
                <Button
                    type="primary"
                    onClick={handleSubmit}
                    loading={loading.submit}
                    icon={operationType === 'new' ? <FolderOpenOutlined /> : <EditOutlined />}
                    size="large"
                >
                  {operationType === 'new' ? '提交档案' : '更新档案'}
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </div>
  );
};

export default ArchiveUploadPage;
