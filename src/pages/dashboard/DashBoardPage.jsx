import React, { useEffect, useState, useCallback } from 'react';
import { Card, Statistic, Row, Col, Spin, Progress, Table, Tag, message, Result, Empty, Button, Menu } from 'antd';
import { ClockCircleOutlined, FileTextOutlined, AlertOutlined, CheckCircleOutlined } from '@ant-design/icons';
import request from '../../api/request';
import './DashBoardPage.css';

const DashBoardPage = () => {
    // 状态管理
    const [stats, setStats] = useState(null);
    const [recentProjects, setRecentProjects] = useState([]);
    const [recentReports, setRecentReports] = useState([]); // 新增
    const [highRisks, setHighRisks] = useState([]); // 新增
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // 获取用户列表
    const fetchUsers = useCallback(async () => {
        try {
            const response = await request.get('/users');
            return response.data || [];
        } catch (err) {
            console.error('获取用户列表失败:', err);
            message.warning('获取用户信息失败，负责人显示可能异常');
            return [];
        }
    }, []);

    // 获取仪表盘数据
    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);
            // 并行请求统计数据、最近项目、最近报告、高风险项和用户列表
            const [statsRes, projectsRes, reportsRes, risksRes, usersData] = await Promise.all([
                request.get('/dashboard/stats'),
                request.get('/projects?limit=5'),
                request.get('/dashboard/reports'),
                request.get('/dashboard/risks'),
                fetchUsers()
            ]);

            // 存储用户数据
            setUsers(usersData);

            // 处理统计数据
            const statsData = statsRes.data || {};
            setStats({
                totalProjects: statsData.totalProjects || 0,
                activeProjects: statsData.activeProjects || 0,
                totalAudits: statsData.totalAudits || 0,
                passRate: statsData.passRate || 0,
                // 新增报告和风险统计
                reports: statsData.reports || { total: 0, pending: 0, published: 0 },
                risks: statsData.risks || { total: 0, high: 0, critical: 0, mitigated: 0 }
            });

            // 处理最近项目数据
            const projectsData = projectsRes.data || [];
            setRecentProjects(
                projectsData.map(project => ({
                    id: project.id || project._id,
                    name: project.name || '未知项目',
                    leaderId: project.leader || project.createdBy,
                    progress: project.progress || 0,
                    status: project.status || '未开始'
                }))
            );

            // 处理最近报告数据
            const reportsData = reportsRes.data || [];
            setRecentReports(
                reportsData.map(report => ({
                    id: report.id || report._id,
                    title: report.title || '未知报告',
                    projectName: report.projectId?.name || '未知项目',
                    status: report.status || 'draft',
                    createdAt: report.createdAt || new Date()
                }))
            );

            // 处理高风险项数据
            const risksData = risksRes.data || [];
            setHighRisks(
                risksData.map(risk => ({
                    id: risk.id || risk._id,
                    issue: risk.issue || '未知风险',
                    projectName: risk.projectId?.name || '未知项目',
                    riskLevel: risk.riskLevel || 'medium',
                    status: risk.status || 'identified'
                }))
            );

            setError(null);
        } catch (err) {
            console.error('仪表盘数据获取失败:', err);
            setError('获取仪表盘数据失败，请稍后重试');
            message.error('数据加载失败');
        } finally {
            setLoading(false);
        }
    }, [fetchUsers]);

    // 初始化加载数据
    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // 根据用户ID查询用户名
    const getUserNameById = (userId) => {
        if (!userId) return '未知';
        const user = users.find(u => u._id === userId || u.id === userId);
        return user ? user.name : `未知用户(${userId})`;
    };

    // 项目表格列配置
    const projectColumns = [
        { title: '项目名称', dataIndex: 'name', key: 'name', ellipsis: true },
        {
            title: '负责人',
            dataIndex: 'leaderId',
            key: 'leader',
            render: (userId) => getUserNameById(userId)
        },
        {
            title: '进度',
            dataIndex: 'progress',
            key: 'progress',
            render: (progress) => <Progress percent={progress} size="small" />
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const colorMap = {
                    '进行中': 'processing',
                    '已完成': 'success',
                    '暂停': 'warning',
                    '未开始': 'default'
                };
                return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
            }
        }
    ];

    // 报告表格列配置
    const reportColumns = [
        { title: '报告标题', dataIndex: 'title', key: 'title', ellipsis: true },
        { title: '所属项目', dataIndex: 'projectName', key: 'projectName', ellipsis: true },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const statusMap = {
                    'draft': { text: '草稿', color: 'default' },
                    'review': { text: '审核中', color: 'processing' },
                    'approved': { text: '已批准', color: 'warning' },
                    'published': { text: '已发布', color: 'success' }
                };
                const { text, color } = statusMap[status] || { text: status, color: 'default' };
                return <Tag color={color}>{text}</Tag>;
            }
        },
        {
            title: '创建时间',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date) => new Date(date).toLocaleDateString()
        }
    ];

    // 风险表格列配置
    const riskColumns = [
        { title: '风险问题', dataIndex: 'issue', key: 'issue', ellipsis: true },
        { title: '所属项目', dataIndex: 'projectName', key: 'projectName', ellipsis: true },
        {
            title: '风险等级',
            dataIndex: 'riskLevel',
            key: 'riskLevel',
            render: (level) => {
                const levelMap = {
                    'low': { text: '低', color: 'success' },
                    'medium': { text: '中', color: 'warning' },
                    'high': { text: '高', color: 'error' },
                    'critical': { text: '严重', color: 'magenta' }
                };
                const { text, color } = levelMap[level] || { text: level, color: 'default' };
                return <Tag color={color}>{text}</Tag>;
            }
        },
        {
            title: '处理状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const statusMap = {
                    'identified': { text: '已识别', color: 'default' },
                    'assessed': { text: '已评估', color: 'processing' },
                    'mitigated': { text: '已缓解', color: 'success' },
                    'closed': { text: '已关闭', color: 'default' }
                };
                const { text, color } = statusMap[status] || { text: status, color: 'default' };
                return <Tag color={color}>{text}</Tag>;
            }
        }
    ];

    // 加载状态
    if (loading) {
        return (
            <div className="dashboard-loading">
                <Spin size="large" tip="加载数据中..." />
            </div>
        );
    }

    // 错误状态
    if (error) {
        return (
            <div className="error-container">
                <Result
                    status="warning"
                    title={error}
                    extra={
                        <Button
                            onClick={fetchDashboardData}
                            type="primary"
                        >
                            重试
                        </Button>
                    }
                />
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="page-header">
                <h2 className="page-title">审计项目仪表盘</h2>
                
                {/* 新增功能栏 */}
                <div className="dashboard-menu">
                    <Menu mode="horizontal" defaultSelectedKeys={['dashboard']}>
                        <Menu.Item key="dashboard">
                            仪表盘
                        </Menu.Item>
                        <Menu.Item key="reports">
                            <span onClick={() => message.info('跳转到报告页面')} style={{ cursor: 'pointer' }}>
                                <FileTextOutlined style={{ marginRight: 5 }} /> 报告管理
                            </span>
                        </Menu.Item>
                        <Menu.Item key="projects">
                            项目管理
                        </Menu.Item>
                        <Menu.Item key="risks">
                            <span onClick={() => message.info('跳转到风险页面')} style={{ cursor: 'pointer' }}>
                                <AlertOutlined style={{ marginRight: 5 }} /> 风险评估
                            </span>
                        </Menu.Item>
                    </Menu>
                </div>
                {/* 功能栏结束 */}
            </div>

            {/* 统计卡片区域 */}
            <Row gutter={[16, 16]} className="stats-row">
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="总项目数"
                            value={stats.totalProjects}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="进行中项目"
                            value={stats.activeProjects}
                            valueStyle={{ color: '#1890ff' }}
                            prefix={<ClockCircleOutlined />}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="总审计数"
                            value={stats.totalAudits}
                            valueStyle={{ color: '#722ed1' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="通过率"
                            value={stats.passRate}
                            valueStyle={{ color: '#f5222d' }}
                            suffix="%"
                        />
                    </Card>
                </Col>
                {/* 新增报告统计卡片 */}
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="总报告数"
                            value={stats.reports.total}
                            valueStyle={{ color: '#fa8c16' }}
                            prefix={<FileTextOutlined />}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="已发布报告"
                            value={stats.reports.published}
                            valueStyle={{ color: '#52c41a' }}
                        />
                    </Card>
                </Col>
                {/* 新增风险统计卡片 */}
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="高风险项"
                            value={stats.risks.high + stats.risks.critical}
                            valueStyle={{ color: '#ff4d4f' }}
                            prefix={<AlertOutlined />}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="已缓解风险"
                            value={stats.risks.mitigated}
                            valueStyle={{ color: '#1890ff' }}
                            prefix={<CheckCircleOutlined />}
                        />
                    </Card>
                </Col>
            </Row>

            {/* 最近项目表格 */}
            <Card className="recent-projects-card table-container">
                <div className="card-header">
                    <h3>最近项目</h3>
                </div>

                {recentProjects.length > 0 ? (
                    <Table
                        dataSource={recentProjects}
                        columns={projectColumns}
                        rowKey="id"
                        pagination={{ pageSize: 5 }}
                        showHeader={true}
                    />
                ) : (
                    <Empty
                        description="暂无项目数据"
                        style={{ padding: '50px 0' }}
                    />
                )}
            </Card>

            {/* 新增：最近报告表格 */}
            <Card className="recent-projects-card table-container" style={{ marginTop: 24 }}>
                <div className="card-header">
                    <h3>最近报告</h3>
                </div>

                {recentReports.length > 0 ? (
                    <Table
                        dataSource={recentReports}
                        columns={reportColumns}
                        rowKey="id"
                        pagination={{ pageSize: 5 }}
                        showHeader={true}
                    />
                ) : (
                    <Empty
                        description="暂无报告数据"
                        style={{ padding: '50px 0' }}
                    />
                )}
            </Card>

            {/* 新增：高风险项表格 */}
            <Card className="recent-projects-card table-container" style={{ marginTop: 24 }}>
                <div className="card-header">
                    <h3>高风险项</h3>
                </div>

                {highRisks.length > 0 ? (
                    <Table
                        dataSource={highRisks}
                        columns={riskColumns}
                        rowKey="id"
                        pagination={{ pageSize: 5 }}
                        showHeader={true}
                    />
                ) : (
                    <Empty
                        description="暂无高风险数据"
                        style={{ padding: '50px 0' }}
                    />
                )}
            </Card>
        </div>
    );
};

export default DashBoardPage;
