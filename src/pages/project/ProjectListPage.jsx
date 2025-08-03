import React, { useEffect, useState, useCallback } from 'react';
import { Table, Button, Input, Space, Tag, message, Spin, Card, Empty, Modal } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import request from '../../api/request';
import './ProjectListPage.css';
import { useNavigate } from 'react-router-dom';

const ProjectListPage = () => {
    const navigate = useNavigate();
    // 状态管理
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [initialProjects, setInitialProjects] = useState([]); // 存储原始数据用于重置

    // 获取用户列表（用于ID转用户名）
    const fetchUsers = useCallback(async () => {
        try {
            const response = await request.get('/users'); // 添加/api前缀
            return response.data || [];
        } catch (err) {
            console.error('获取用户列表失败:', err);
            message.warning('获取用户信息失败，部分显示可能异常');
            return [];
        }
    }, []);

    // 获取项目列表数据
    const fetchProjects = useCallback(async () => {
        try {
            setLoading(true);
            // 并行请求项目和用户数据
            const [projectsResponse, usersData] = await Promise.all([
                request.get('/projects'), // 添加/api前缀
                fetchUsers()
            ]);

            setUsers(usersData);

            const projectData = projectsResponse.data || [];
            if (!Array.isArray(projectData)) {
                throw new Error('项目数据格式错误，预期为数组');
            }

            setProjects(projectData);
            setInitialProjects(projectData); // 保存原始数据
            setError(null);
        } catch (err) {
            console.error('获取项目列表失败:', err);
            setError('无法加载项目数据，请检查网络或联系管理员');
            message.error('项目加载失败');
        } finally {
            setLoading(false);
        }
    }, [fetchUsers]);

    // 初始化加载
    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    // ID转用户名
    const getUserNameById = (userId) => {
        if (!userId) return '未知';
        const user = users.find(u => u._id === userId || u.id === userId);
        return user ? user.name : `未知用户(${userId})`;
    };

    // 搜索处理
    const handleSearch = () => {
        const lowerSearchText = searchText.toLowerCase();
        const filtered = initialProjects.filter(project =>
            (project.name?.toLowerCase().includes(lowerSearchText)) ||
            (getUserNameById(project.createdBy)?.toLowerCase().includes(lowerSearchText))
        );
        setProjects(filtered);
    };

    // 重置搜索
    const handleReset = () => {
        setSearchText('');
        setProjects(initialProjects); // 从原始数据重置
    };

    // 新建项目
    const handleAddProject = () => {
        // 替换消息提示为路由跳转
        navigate('/projects/new');
    };

    // 编辑项目
    const handleEditProject = (record) => {
        navigate(`/projects/edit/${record.id || record._id}`);
    };

    // 删除项目
    const handleDeleteProject = async (id, name) => {
        Modal.confirm({
            title: '确认删除',
            content: `确定要删除项目"${name}"吗？此操作不可撤销。`,
            okText: '确认',
            cancelText: '取消',
            onOk: async () => {
                try {
                    await request.delete(`/projects/${id}`);
                    message.success('项目删除成功');
                    fetchProjects(); // 重新加载数据
                } catch (err) {
                    console.error('删除项目失败:', err);
                    message.error('删除项目失败，请重试');
                }
            }
        });
    };

    // 表格列配置
            // 在文件顶部定义状态常量
        const PROJECT_STATUS = {
          IN_PROGRESS: '进行中',
          COMPLETED: '已完成',
          PAUSED: '暂停',
          NOT_STARTED: '未开始'
        };

        // 添加英文状态到中文状态的映射
        const STATUS_MAP = {
          'progressing': PROJECT_STATUS.IN_PROGRESS,
          'completed': PROJECT_STATUS.COMPLETED,
          'paused': PROJECT_STATUS.PAUSED,
          'pending': PROJECT_STATUS.NOT_STARTED
        };

    const columns = [
        {
            title: '项目名称',
            dataIndex: 'name',
            key: 'name',
            ellipsis: true,
        },
        {
            title: '负责人',
            dataIndex: 'createdBy',
            key: 'leader',
            render: (userId) => getUserNameById(userId)
        },
        {
            title: '开始日期',
            dataIndex: 'createdAt',
            key: 'startDate',
            render: (date) => date ? new Date(date).toLocaleDateString() : '未设置'
        },
        {
            title: '完成日期',
            dataIndex: 'updatedAt',
            key: 'updateDate',
            render: (date) => date ? new Date(date).toLocaleDateString() : '未设置'
        },
        {
            title: '项目描述',
            dataIndex: 'description',
            key: 'description',
            ellipsis: true,
        },

        
        // 然后在列配置中使用
        {
          title: '状态',
          dataIndex: 'status',
          key: 'status',
          render: (status) => {
            const colorMap = {
              [PROJECT_STATUS.IN_PROGRESS]: 'processing',
              [PROJECT_STATUS.COMPLETED]: 'success',
              [PROJECT_STATUS.PAUSED]: 'warning',
              [PROJECT_STATUS.NOT_STARTED]: 'default'
            };
            // 将英文状态转换为中文状态
            const chineseStatus = STATUS_MAP[status.toLowerCase()] || status;
            return <Tag color={colorMap[chineseStatus] || 'default'}>{chineseStatus}</Tag>;
          }},
        
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        icon={<EditOutlined />}
                        size="small"
                        type="text"
                        onClick={() => handleEditProject(record)}
                        className="operation-btn"
                    >
                        编辑
                    </Button>
                    <Button
                        icon={<DeleteOutlined />}
                        size="small"
                        type="text"
                        danger
                        onClick={() => handleDeleteProject(record.id || record._id, record.name)}
                        className="operation-btn"
                    >
                        删除
                    </Button>
                </Space>
            ),
        },
    ];

    // 加载状态
    if (loading) {
        return (
            <div className="loading-container">
                <Spin size="large" tip="加载项目数据中..." />
            </div>
        );
    }

    // 错误状态
    if (error) {
        return (
            <div className="error-container">
                <p>{error}</p>
                <Button onClick={fetchProjects} type="primary" style={{ marginTop: 16 }}>
                    重试
                </Button>
            </div>
        );
    }

    return (
        <div className="project-page">
            <div className="page-header">
                <h2 className="page-title">审计项目列表</h2>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAddProject}
                >
                    新建项目
                </Button>
            </div>

            <div className="table-container">
                <Card>
                    <div className="project-search" style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
                        <Input
                            placeholder="搜索项目名称或负责人"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            onPressEnter={handleSearch}
                            style={{ width: 300 }}
                        />
                        <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                            搜索
                        </Button>
                        <Button onClick={handleReset}>重置</Button>
                    </div>

                    {projects.length === 0 ? (
                        <Empty
                            description="暂无审计项目数据"
                            style={{ padding: '50px 0' }}
                        >
                            <Button
                                type="primary"
                                icon={<PlusOutlined />}
                                onClick={handleAddProject}
                            >
                                新建第一个项目
                            </Button>
                        </Empty>
                    ) : (
                        <Table
                            columns={columns}
                            dataSource={projects}
                            rowKey={record => record.id || record._id}
                            pagination={{ pageSize: 10 }}
                        />
                    )}
                </Card>
            </div>
        </div>
    );
};

export default ProjectListPage;