import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Space, Tag, Input, DatePicker, Select, message, Menu, Dropdown, Modal } from 'antd';
import { EyeOutlined, CheckCircleOutlined, CloseCircleOutlined, FilterOutlined, ClearOutlined } from '@ant-design/icons';
import { getArchives, updateArchiveStatus } from '../../api/archiveApi';
import { getArchiveCategories } from '../../api/archiveCategoryApi';
import ArchivePreview from '../../components/archives/ArchivePreview';
import useAuth from '../../hooks/useAuth';
import moment from 'moment';

const { RangePicker } = DatePicker;
const { Option } = Select;

// 验证档案分类数据格式
const validateCategoryData = (category) => {
  return category && typeof category === 'object' && '_id' in category && 'name' in category;
};

// 验证档案数据格式
const validateArchiveData = (archive) => {
  return archive && typeof archive === 'object' && '_id' in archive && 'name' in archive;
};

// 处理API响应的通用函数
const processApiResponse = (response) => {
  if (response && typeof response === 'object' && response.success && Array.isArray(response.data)) {
    return response.data;
  }
  if (Array.isArray(response)) {
    return response;
  }
  throw new Error(`API响应格式错误，预期包含data数组的对象，实际收到: ${typeof response}`);
};

const ArchiveListPage = () => {
  const { user } = useAuth();

  // 状态管理
  const [allArchives, setAllArchives] = useState([]); // 存储所有档案（第一步展示用）
  const [filteredArchives, setFilteredArchives] = useState([]); // 存储筛选后的档案（第二步用）
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentArchive, setCurrentArchive] = useState(null);
  const [actionLoading, setActionLoading] = useState({});
  const [isFilterActive, setIsFilterActive] = useState(false); // 标记筛选功能是否激活

  // 筛选条件
  const [filters, setFilters] = useState({
    keyword: '',
    categoryId: '',
    status: '',
    dateRange: null,
    uploaderId: ''
  });

  // 权限判断
  const isArchiveManager = user?.role === 'archiveManager' || user?.role === 'admin';

  // 第一步：获取所有档案（基础列表）
  const fetchAllArchives = useCallback(async () => {
    try {
      setLoading(true);

      // 构建基础查询参数（仅包含权限相关）
      const params = new URLSearchParams();

      // 非管理员只能查看自己上传的档案
      if (!isArchiveManager && user?._id) {
        params.append('uploaderId', user._id);
      }

      const response = await getArchives(params);
      const data = processApiResponse(response);
      const validArchives = data.filter(validateArchiveData);

      setAllArchives(validArchives);
      // 初始状态下，筛选列表等于全部列表
      setFilteredArchives(validArchives);

      if (validArchives.length < data.length) {
        message.warning(`发现 ${data.length - validArchives.length} 条无效的档案数据`);
      }
    } catch (error) {
      message.error('加载档案列表失败：' + (error.message || '未知错误'));
      console.error('档案数据获取错误:', error);
      setAllArchives([]);
      setFilteredArchives([]);
    } finally {
      setLoading(false);
    }
  }, [isArchiveManager, user?._id]);

  // 加载档案分类和初始档案列表
  useEffect(() => {
    if (user) {
      fetchAllArchives();
    }

    const fetchCategories = async () => {
      try {
        const response = await getArchiveCategories();
        const data = processApiResponse(response);
        const validCategories = data.filter(validateCategoryData);
        setCategories(validCategories);

        if (validCategories.length < data.length) {
          message.warning(`发现 ${data.length - validCategories.length} 条无效的分类数据`);
        }
      } catch (error) {
        message.error('加载分类失败：' + (error.message || '未知错误'));
        console.error('分类数据获取错误:', error);
      }
    };

    fetchCategories();
  }, [user, fetchAllArchives]);

  // 第二步：执行筛选逻辑
  const applyFilters = useCallback(() => {
    // 如果没有激活筛选，直接返回全部档案
    if (!isFilterActive) {
      setFilteredArchives(allArchives);
      return;
    }

    // 基于所有档案进行本地筛选
    let result = [...allArchives];

    // 关键词筛选
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase();
      result = result.filter(archive =>
          (archive.name && archive.name.toLowerCase().includes(keyword)) ||
          (archive.description && archive.description.toLowerCase().includes(keyword))
      );
    }

    // 分类筛选
    if (filters.categoryId) {
      result = result.filter(archive =>
          archive.categoryId?._id === filters.categoryId
      );
    }

    // 状态筛选
    if (filters.status) {
      result = result.filter(archive => archive.status === filters.status);
    }

    // 日期范围筛选
    if (filters.dateRange && filters.dateRange.length === 2) {
      const startDate = filters.dateRange[0].startOf('day').toDate();
      const endDate = filters.dateRange[1].endOf('day').toDate();

      result = result.filter(archive => {
        if (!archive.createdAt) return false;
        const archiveDate = new Date(archive.createdAt);
        return archiveDate >= startDate && archiveDate <= endDate;
      });
    }

    setFilteredArchives(result);
  }, [allArchives, filters, isFilterActive]);

  // 当筛选条件或激活状态变化时应用筛选
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // 处理筛选条件变化
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    // 当有任何筛选条件时自动激活筛选功能
    setIsFilterActive(true);
  };

  // 重置筛选条件
  const resetFilters = () => {
    setFilters({
      keyword: '',
      categoryId: '',
      status: '',
      dateRange: null,
      uploaderId: ''
    });
    // 关闭筛选功能，回到原始列表
    setIsFilterActive(false);
  };

  // 手动触发筛选（即使没有填写条件也激活筛选状态）
  const triggerFilter = () => {
    setIsFilterActive(true);
    applyFilters();
  };

  // 查看档案详情
  const handleView = (archive) => {
    setCurrentArchive(archive);
    setPreviewVisible(true);
  };

  // 处理档案状态更新（接收/退回）
  const handleStatusChange = async (archiveId, status, reason = '') => {
    if (status === 'rejected' && !reason) {
      message.error('请填写退回理由');
      return;
    }

    setActionLoading(prev => ({ ...prev, [archiveId]: true }));

    try {
      if (!archiveId || typeof archiveId !== 'string') {
        throw new Error('无效的档案ID');
      }

      await updateArchiveStatus(archiveId, { status, rejectReason: reason });
      message.success(status === 'accepted' ? '档案已接收' : '档案已退回');
      // 更新状态后重新获取所有档案
      fetchAllArchives();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
      console.error('状态更新错误:', error);
    } finally {
      setActionLoading(prev => ({ ...prev, [archiveId]: false }));
    }
  };

  // 处理退回确认
  const handleReject = (archiveId) => {
    Modal.confirm({
      title: '退回档案',
      content: <Input.TextArea rows={3} placeholder="请输入退回理由" id="rejectReason" />,
      onOk: () => {
        const reason = document.getElementById('rejectReason').value;
        handleStatusChange(archiveId, 'rejected', reason);
      },
      okText: '确认退回',
      cancelText: '取消'
    });
  };

  // 档案状态标签样式
  const getStatusTag = (status) => {
    switch (status) {
      case 'pending':
        return <Tag color="orange">待接收</Tag>;
      case 'accepted':
        return <Tag color="green">已接收</Tag>;
      case 'rejected':
        return <Tag color="red">已退回</Tag>;
      case 'archived':
        return <Tag color="yellow">已存档</Tag>;
      default:
        return <Tag color="gray">未知状态</Tag>;
    }
  };

  // 操作菜单（更多选项）
  const getActionMenu = (record) => (
      <Menu>
        <Menu.Item
            key="view"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
        >
          查看详情
        </Menu.Item>

        {isArchiveManager && record.status === 'pending' && (
            <>
              <Menu.Item
                  key="accept"
                  icon={<CheckCircleOutlined />}
                  onClick={() => handleStatusChange(record._id, 'accepted')}
              >
                接收档案
              </Menu.Item>
              <Menu.Item
                  key="reject"
                  icon={<CloseCircleOutlined />}
                  onClick={() => handleReject(record._id)}
              >
                退回档案
              </Menu.Item>
            </>
        )}
      </Menu>
  );

  // 表格列定义
  const columns = [
    {
      title: '档案名称',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      render: (text, record) => (
          <div style={{ cursor: 'pointer' }} onClick={() => handleView(record)}>
            {text || '未知名称'}
          </div>
      )
    },
    {
      title: '原始文件名',
      dataIndex: 'originalName',
      key: 'originalName',
      ellipsis: true,
      render: (text) => text || '未知'
    },
    {
      title: '所属分类',
      dataIndex: 'categoryId',
      key: 'category',
      render: (category) => {
        if (category && validateCategoryData(category)) {
          return category.name;
        }
        return '未分类';
      },
      filters: categories.map(cat => ({
        text: cat.name,
        value: cat._id
      })),
      onFilter: (value, record) => record.categoryId?._id === value,
    },
    {
      title: '文件大小',
      dataIndex: 'fileSize',
      key: 'fileSize',
      render: (size) => {
        if (size && typeof size === 'number') {
          return `${(size / (1024 * 1024)).toFixed(2)} MB`;
        }
        return '未知';
      },
    },
    {
      title: '上传人',
      dataIndex: 'uploaderId',
      key: 'uploader',
      render: (uploader) => uploader?.name || '未知',
    },
    {
      title: '上传时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (time) => {
        if (time && !isNaN(new Date(time).getTime())) {
          return moment(time).format('YYYY-MM-DD HH:mm');
        }
        return '未知时间';
      },
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
      filters: [
        { text: '待接收', value: 'pending' },
        { text: '已接收', value: 'accepted' },
        { text: '已退回', value: 'rejected' },
        { text: '已存档', value: 'archived' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
          <Space size="middle">
            <Button
                type="text"
                icon={<EyeOutlined />}
                size="small"
                onClick={() => handleView(record)}
            >
              查看
            </Button>

            {isArchiveManager && record.status === 'pending' && (
                <Space size="small">
                  <Button
                      type="text"
                      icon={<CheckCircleOutlined />}
                      size="small"
                      style={{ color: 'green' }}
                      loading={actionLoading[record._id]}
                      onClick={() => handleStatusChange(record._id, 'accepted')}
                  >
                    接收
                  </Button>
                  <Button
                      type="text"
                      icon={<CloseCircleOutlined />}
                      size="small"
                      style={{ color: 'red' }}
                      loading={actionLoading[record._id]}
                      onClick={() => handleReject(record._id)}
                  >
                    退回
                  </Button>
                </Space>
            )}

            <Dropdown overlay={getActionMenu(record)}>
              <Button type="text" size="small">
                更多
              </Button>
            </Dropdown>
          </Space>
      ),
    }
  ];

  return (
      <div className="archive-list-page">
        <div className="filter-bar" style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
          {/* 显示筛选状态 */}
          {isFilterActive && (
              <Tag icon={<FilterOutlined />} color="blue">
                筛选已激活
              </Tag>
          )}

          <Input
              placeholder="搜索档案名称或描述"
              value={filters.keyword}
              onChange={(e) => handleFilterChange('keyword', e.target.value)}
              style={{ width: 200 }}
          />
          <Select
              placeholder="选择分类"
              style={{ width: 180 }}
              value={filters.categoryId}
              onChange={(value) => handleFilterChange('categoryId', value)}
              allowClear
          >
            {categories.map(category => (
                <Option key={category._id} value={category._id}>
                  {category.name}
                </Option>
            ))}
          </Select>
          <Select
              placeholder="选择状态"
              style={{ width: 140 }}
              value={filters.status}
              onChange={(value) => handleFilterChange('status', value)}
              allowClear
          >
            <Option value="pending">待接收</Option>
            <Option value="accepted">已接收</Option>
            <Option value="archived">已存档</Option>
            <Option value="rejected">已退回</Option>
          </Select>
          <RangePicker
              placeholder={['开始日期', '结束日期']}
              value={filters.dateRange}
              onChange={(date) => handleFilterChange('dateRange', date)}
              style={{ width: 300 }}
          />
          <Button type="primary" icon={<FilterOutlined />} onClick={triggerFilter}>
            应用筛选
          </Button>
          <Button icon={<ClearOutlined />} onClick={resetFilters}>
            重置
          </Button>
        </div>

        <Table
            columns={columns}
            dataSource={isFilterActive ? filteredArchives : allArchives}
            rowKey="_id"
            loading={loading}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: isFilterActive ? '没有符合筛选条件的档案' : '暂无档案数据' }}
        />

        {/* 档案预览弹窗 */}
        <ArchivePreview
            visible={previewVisible}
            archiveId={currentArchive?._id}
            archive={currentArchive}  // 传递完整档案数据
            onClose={() => setPreviewVisible(false)}
        />
      </div>
  );
};

export default ArchiveListPage;