import React, { useState, useEffect } from 'react';
import { Modal, Spin, message, Typography, Button, Space, Tag, Divider } from 'antd';
import {
    DownloadOutlined,
    EyeOutlined,
    FilePdfOutlined,
    FileImageOutlined,
    FileWordOutlined,
    FileExcelOutlined,
    FileTextOutlined
} from '@ant-design/icons';
import { getArchiveDetail, downloadArchive, previewArchive } from '../../api/archiveApi';
import PDFViewer from './PDFViewer';
import ImageViewer from './ImageViewer';
import moment from 'moment';
import request from '../../api/request'; // 导入请求工具，使用项目中已有的基础URL配置

const { Title, Text } = Typography;

// 验证档案数据完整性
const validateArchiveData = (archive) => {
    return archive && typeof archive === 'object' &&
        '_id' in archive && 'name' in archive &&
        'status' in archive;
};

// 处理文件路径，提取有效的相对路径
const getValidRelativePath = (storagePath) => {
    if (!storagePath) return '';

    // 处理Windows风格路径（反斜杠）
    const normalizedPath = storagePath.replace(/\\/g, '/');

    // 提取从/uploads/开始的相对路径
    const uploadsIndex = normalizedPath.indexOf('/uploads/');
    if (uploadsIndex !== -1) {
        return normalizedPath.substring(uploadsIndex);
    }

    // 如果没有找到/uploads/，直接返回处理后的路径（作为备选方案）
    return normalizedPath;
};

// 构建完整的文件访问URL
const getFileUrl = (storagePath) => {
    if (!storagePath) return '';

    // 获取有效的相对路径
    const relativePath = getValidRelativePath(storagePath);

    // 使用请求工具的基础URL构建完整路径（避免硬编码域名）
    // 修复URL拼接缺少斜杠的问题
    const baseUrl = request.defaults.baseURL.endsWith('/') ? request.defaults.baseURL : `${request.defaults.baseURL}/`;
    return `${baseUrl}${relativePath}`;
};

const ArchivePreview = ({ visible, archiveId, archive: propsArchive, onClose }) => {
    const [archive, setArchive] = useState(null);
    const [loading, setLoading] = useState(true);
    const [previewVisible, setPreviewVisible] = useState(false);
    const [downloading, setDownloading] = useState(false);

    // 核心逻辑：优先使用父组件传递的完整数据
    useEffect(() => {
        // 重置状态
        setLoading(true);
        setArchive(null);

        // 如果弹窗关闭，不执行任何操作
        if (!visible) return;

        // 1. 优先使用父组件传递的完整数据
        if (validateArchiveData(propsArchive)) {
            console.log('使用列表页传递的数据');
            setArchive(propsArchive);
            setLoading(false);
            return;
        }

        // 2. 如果没有传递完整数据，才通过ID请求
        if (archiveId) {
            console.log('通过ID请求数据:', archiveId);
            const fetchArchive = async () => {
                try {
                    const data = await getArchiveDetail(archiveId);
                    if (validateArchiveData(data)) {
                        setArchive(data);
                    } else {
                        message.error('获取的档案数据不完整');
                    }
                } catch (error) {
                    message.error('加载档案详情失败：' + (error.message || '未知错误'));
                    console.error('档案详情加载错误:', error);
                } finally {
                    setLoading(false);
                }
            };

            fetchArchive();
        } else {
            // 既没有传递数据也没有ID
            message.error('缺少档案信息，无法预览');
            setLoading(false);
        }
    }, [visible, propsArchive, archiveId]);
    // 下载档案文件
    const handleDownload = async () => {
        if (!archive || !archive.storagePath) return;
        try {
            setDownloading(true);
            // 移除未使用的 getFileExtension 函数
            
            // 从存储路径中提取纯文件名
            // 修复ESLint警告并支持Windows和Unix路径分隔符
            const fileName = archive.storagePath.replace(/^.*[/\\]/,'');
            // 移除未使用的 cleanFileName 变量
            
            // 修复404错误：使用完整存储路径而非清理后的文件名
            const normalizedStoragePath = archive.storagePath.replace(/\\/g, '/');
            const response = await downloadArchive(normalizedStoragePath);
            // 处理文件下载
            const blob = new Blob([response.data], {
                type: archive.fileType || 'application/octet-stream'
            });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            // 优先使用原始文件名，其次使用存储路径中的文件名
            a.download = archive.originalName || fileName.replace(/^(uploads\/archives\/|uploads\/)/, '') || `archive-${archive._id}`;
            document.body.appendChild(a);
            a.click();

            // 清理资源
            setTimeout(() => {
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }, 100);

            message.success(`"${archive.name}" 下载已开始`);
        } catch (error) {
            message.error('下载失败：' + (error.message || '网络错误'));
            console.error('文件下载错误:', error);
        } finally {
            setDownloading(false);
        }
    };

    // 根据文件类型返回对应图标
    const getFileIcon = (fileType) => {
        if (!fileType) return <FileTextOutlined style={{ color: '#6b7280', fontSize: 20 }} />;

        if (fileType.includes('pdf')) {
            return <FilePdfOutlined style={{ color: '#e83e3e', fontSize: 20 }} />;
        }
        if (fileType.includes('image')) {
            return <FileImageOutlined style={{ color: '#38bdf8', fontSize: 20 }} />;
        }
        if (fileType.includes('word') || fileType.includes('doc')) {
            return <FileWordOutlined style={{ color: '#2563eb', fontSize: 20 }} />;
        }
        if (fileType.includes('excel') || fileType.includes('xls')) {
            return <FileExcelOutlined style={{ color: '#10b981', fontSize: 20 }} />;
        }
        return <FileTextOutlined style={{ color: '#6b7280', fontSize: 20 }} />;
    };

    // 处理文件预览
    const handlePreview = async () => {
        if (!archive) return;
    
        if (!['accepted', 'archived'].includes(archive.status)) {
            message.warning('仅已接收或已存档的档案可预览');
            return;
        }
    
        if (!archive.storagePath) {
            message.error('文件路径不存在，无法预览');
            return;
        }
    
        // 增强文件类型检测
        const { fileType, originalName, storagePath } = archive;
        let isPDF = false;
        let isImage = false;
        // 删除未使用的previewUrl变量
    
        // 获取文件扩展名（小写）
        const fileExtension = originalName?.split('.').pop()?.toLowerCase() || '';

        // 常见图片格式列表
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff'];
        // 常见文档格式列表
        const documentExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'];

        // 结合MIME类型和文件后缀名判断
        if (fileType?.includes('pdf') || fileExtension === 'pdf') {
            isPDF = true;
        } else if (
            fileType?.includes('image') ||
            imageExtensions.includes(fileExtension)
        ) {
            isImage = true;
        } else if (
            documentExtensions.includes(fileExtension)
        ) {
            // 其他文档格式，这里可以扩展处理逻辑
            // 目前我们将其视为不支持预览的格式
        } else {
            // 未知格式
            message.info(`不支持的文件格式: ${fileExtension}`);
            return;
        }
    
        try {
            if (isPDF) {
                // PDF文件预览 - 使用专门的PDFViewer组件
                // 直接使用封装的API函数获取文件
                const response = await previewArchive(storagePath);

                if (response.data instanceof Blob) {
                    // 创建标准Blob URL
                    const blobUrl = URL.createObjectURL(response.data);
                    console.log('创建标准Blob URL用于PDF预览:', blobUrl);

                    // 跟踪创建的Blob URL
                    setCreatedBlobUrls(prev => [...prev, blobUrl]);

                    setPreviewPdfUrl(blobUrl);
                    setPreviewVisible(true);
                } else {
                    throw new Error('返回数据不是有效的Blob对象');
                }
            } else if (isImage) {
                // 图片文件预览 - 使用专门的ImageViewer组件
                // 直接使用封装的API函数获取文件
                const response = await previewArchive(storagePath);

                if (response.data instanceof Blob) {
                    // 创建标准Blob URL
                    const blobUrl = URL.createObjectURL(response.data);
                    console.log('创建标准Blob URL:', blobUrl);

                    // 跟踪创建的Blob URL
                    setCreatedBlobUrls(prev => [...prev, blobUrl]);

                    setPreviewImageUrl(blobUrl);
                    setPreviewVisible(true);
                } else {
                    throw new Error('返回数据不是有效的Blob对象');
                }
            } else {
                // 其他文件类型
                setPreviewVisible(true);
            }
        } catch (error) {
            message.error(`预览失败：${error.message || '网络错误'}`);
            console.error('预览错误:', error);
            // 重置预览状态
            setPreviewVisible(false);
        }
    };

    // 预览相关状态 - 这里已经正确声明了变量
    const [previewImageUrl, setPreviewImageUrl] = useState('');
    const [previewPdfUrl, setPreviewPdfUrl] = useState('');
    const [createdBlobUrls, setCreatedBlobUrls] = useState([]);

    // 只保留这个正确位置的useEffect钩子
    useEffect(() => {
        return () => {
            // 组件卸载时撤销所有创建的Blob URLs
            createdBlobUrls.forEach(url => {
                if (url.startsWith('blob:')) {
                    try {
                        URL.revokeObjectURL(url);
                        console.log('已撤销Blob URL:', url);
                    } catch (error) {
                        console.error('撤销Blob URL失败:', error);
                    }
                }
            });
        };
    }, [createdBlobUrls]);

    // 处理预览关闭
    const handlePreviewClose = () => {
        setPreviewVisible(false);
        // 延迟清理，确保组件有时间卸载
        setTimeout(() => {
            setPreviewImageUrl('');
            setPreviewPdfUrl('');
            // 清理所有Blob URLs
            createdBlobUrls.forEach(url => {
                if (url.startsWith('blob:')) {
                    try {
                        URL.revokeObjectURL(url);
                        console.log('已撤销Blob URL:', url);
                    } catch (error) {
                        console.error('撤销Blob URL失败:', error);
                    }
                }
            });
            setCreatedBlobUrls([]);
        }, 300);
    };

    // 加载状态展示
    if (loading) {
        return (
            <Modal
                visible={visible}
                onCancel={onClose}
                title="档案预览"
                width={800}
                footer={null}
                maskClosable={false}
            >
                <div style={{ textAlign: 'center', padding: 50 }}>
                    <Spin size="large" />
                    <p style={{ marginTop: 16 }}>加载档案详情中...</p>
                </div>
            </Modal>
        );
    }

    // 档案不存在时展示
    if (!archive) {
        return (
            <Modal
                visible={visible}
                onCancel={onClose}
                title="档案预览"
                width={800}
                footer={[
                    <Button key="close" onClick={onClose}>关闭</Button>
                ]}
            >
                <div style={{ textAlign: 'center', padding: 50 }}>
                    <Text type="danger">无法加载档案详情，请稍后重试</Text>
                </div>
            </Modal>
        );
    }

    // 从档案数据中提取所需属性
    const { storagePath, originalName } = archive || {};

    return (
        <>            {/* 档案详情弹窗 */}            <Modal
                visible={visible}
                onCancel={onClose}
                title="档案详情"
                width={800}
                maskClosable={false}
                footer={[
                    <Button key="close" onClick={onClose}>关闭</Button>,
                    <Space key="actions">
                        <Button
                            icon={<EyeOutlined />}
                            onClick={handlePreview}
                            disabled={!archive.storagePath || !['accepted', 'archived'].includes(archive.status)}
                        >
                            预览
                        </Button>
                        <Button
                            type="primary"
                            icon={<DownloadOutlined />}
                            onClick={handleDownload}
                            loading={downloading}
                            disabled={!archive.storagePath}
                        >
                            下载
                        </Button>
                    </Space>
                ]}
            >
                <div className="archive-detail">
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                        {getFileIcon(archive.fileType)}
                        <Title level={5} style={{ marginLeft: 16, marginBottom: 0 }}>
                            {archive.name}
                        </Title>
                        <Tag
                            style={{ marginLeft: 16 }}
                            color={
                                archive.status === 'accepted' ? 'green' :
                                    archive.status === 'rejected' ? 'red' :
                                        archive.status === 'archived' ? 'yellow' : 'orange'
                            }
                        >
                            {archive.status === 'accepted' ? '已接收' :
                                archive.status === 'rejected' ? '已退回' :
                                    archive.status === 'archived' ? '已存档' : '待接收'}
                        </Tag>
                    </div>

                    <Divider orientation="left">基本信息</Divider>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <Text strong>原始文件名：</Text>
                            <Text>{archive.originalName || '未知'}</Text>
                        </div>
                        <div>
                            <Text strong>文件大小：</Text>
                            <Text>
                                {archive.fileSize ?
                                    `${(archive.fileSize / (1024 * 1024)).toFixed(2)} MB` :
                                    '未知'}
                            </Text>
                        </div>
                        <div>
                            <Text strong>文件类型：</Text>
                            <Text>{archive.fileType || '未知'}</Text>
                        </div>
                        <div>
                            <Text strong>所属分类：</Text>
                            <Text>{archive.categoryId?.name || archive.category?.name || '未分类'}</Text>
                        </div>
                        <div>
                            <Text strong>上传人：</Text>
                            <Text>{archive.uploaderId?.name || archive.uploader?.name || '未知'}</Text>
                        </div>
                        <div>
                            <Text strong>上传时间：</Text>
                            <Text>
                                {archive.createdAt ?
                                    moment(archive.createdAt).format('YYYY-MM-DD HH:mm') :
                                    '未知'}
                            </Text>
                        </div>
                    </div>

                    {archive.status === 'rejected' && archive.rejectReason && (
                        <>
                            <Divider orientation="left">退回原因</Divider>
                            <Text type="danger">{archive.rejectReason}</Text>
                        </>
                    )}

                    <Divider orientation="left">档案描述</Divider>
                    <Text>{archive.description || '无描述信息'}</Text>
                </div>
            </Modal>

            {/* 图片预览弹窗 */}            <Modal
                visible={previewVisible && previewImageUrl}
                onCancel={handlePreviewClose}
                title="图片预览"
                width={800}
                maskClosable={false}
                footer={[
                    <Button key="close" onClick={handlePreviewClose}>关闭</Button>
                ]}
            >
                <ImageViewer url={previewImageUrl} />
            </Modal>

            {/* PDF预览弹窗 */}            <Modal
                visible={previewVisible && previewPdfUrl}
                onCancel={handlePreviewClose}
                title="PDF预览"
                width={1000}
                maskClosable={false}
                footer={[
                    <Button key="close" onClick={handlePreviewClose}>关闭</Button>
                ]}
            >
                <PDFViewer url={previewPdfUrl} storagePath={storagePath} originalName={originalName} />
            </Modal>

            {/* 其他格式文件预览弹窗 */}            <Modal
                visible={previewVisible && !previewImageUrl && !previewPdfUrl}
                onCancel={handlePreviewClose}
                title="档案预览"
                width={800}
                maskClosable={false}
                footer={[
                    <Button key="close" onClick={handlePreviewClose}>关闭</Button>
                ]}
            >
                <div style={{ textAlign: 'center', padding: 20 }}>
                    <Text>无法预览该格式文档，请下载后查看</Text>
                </div>
            </Modal>
        </>
    );
};

export default ArchivePreview;