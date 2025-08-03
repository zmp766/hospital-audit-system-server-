import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Spin, Alert, Button, message, Typography } from 'antd';
import { ReloadOutlined, DownloadOutlined, LinkOutlined } from '@ant-design/icons';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.entry';
import request from '../../api/request';
import { downloadArchive, previewArchive } from '../../api/archiveApi';

const { Text } = Typography;
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const PDFViewer = ({ url, storagePath, originalName }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [errorDetails, setErrorDetails] = useState('');
    const [reloadTrigger, setReloadTrigger] = useState(0);
    const containerRef = useRef(null);

    // 检查URL有效性
    const isValidUrl = useCallback((url) => {
        try {
            new URL(url);
            return true;
        } catch (e) {
            return false;
        }
    }, []);

    // 检查认证令牌
    const checkAuthToken = useCallback(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            return { valid: false, message: '未找到认证令牌，请重新登录' };
        }
        try {
            // 简单检查JWT令牌格式
            const parts = token.split('.');
            if (parts.length !== 3) {
                return { valid: false, message: '认证令牌格式无效' };
            }
            return { valid: true };
        } catch (e) {
            return { valid: false, message: '认证令牌解析失败' };
        }
    }, []);

    // 直接打开链接（绕过前端请求）
    const openInNewTab = useCallback(() => {
        if (url) {
            window.open(url, '_blank');
        }
    }, [url]);

    // 加载PDF的核心函数
    // 删除未使用的request变量
    const loadPdf = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setErrorDetails('');

            // 前置检查
            if (!url) {
                throw new Error('PDF文件路径为空');
            }

            if (!isValidUrl(url)) {
                throw new Error(`无效的URL格式: ${url}`);
            }

            let blobUrl;
            let blobUrlCreatedByComponent = null;
            // 判断是否为Blob URL
            if (url.startsWith('blob:')) {
                // 直接使用外部创建的Blob URL
                blobUrl = url;
            } else {
                // 非Blob URL，使用previewArchive函数获取文件
                // 确保使用storagePath而非url
                const response = await previewArchive(storagePath);

                // 验证响应
                if (!response.data || !(response.data instanceof Blob)) {
                    throw new Error('未获取到有效的PDF文件数据');
                }

                // 检查文件类型
                if (!response.data.type.includes('pdf')) {
                    throw new Error(`服务器返回的不是PDF文件，类型: ${response.data.type}`);
                }

                // 为Blob URL添加.pdf扩展名，确保浏览器正确识别
                // 创建一个新的Blob，指定类型为application/pdf
                const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
                blobUrl = URL.createObjectURL(pdfBlob);
                blobUrlCreatedByComponent = blobUrl;
            }

            // 加载并渲染PDF
            const pdf = await pdfjsLib.getDocument(blobUrl).promise;

            // 渲染PDF
            if (containerRef.current) {
                containerRef.current.innerHTML = '';

                for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                    const page = await pdf.getPage(pageNum);
                    const viewport = page.getViewport({ scale: 1.5 });

                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;
                    canvas.style.margin = '1rem auto';
                    canvas.style.display = 'block';
                    canvas.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';

                    await page.render({ canvasContext: ctx, viewport }).promise;

                    const pageInfo = document.createElement('div');
                    pageInfo.style.textAlign = 'center';
                    pageInfo.style.margin = '0.5rem 0 1.5rem';
                    pageInfo.style.color = '#666';
                    pageInfo.textContent = `第 ${pageNum} 页，共 ${pdf.numPages} 页`;

                    containerRef.current.appendChild(canvas);
                    containerRef.current.appendChild(pageInfo);
                }
            }

            // 返回组件内部创建的Blob URL，用于后续撤销
            return blobUrlCreatedByComponent;

        } catch (err) {
            console.error('PDF加载失败:', err);

            // 分类错误信息
            let errorMsg = '加载失败: ';
            if (err.message.includes('401')) {
                errorMsg += '未授权访问，请重新登录';
            } else if (err.message.includes('403')) {
                errorMsg += '没有访问权限';
            } else if (err.message.includes('404')) {
                errorMsg += '文件不存在或已被删除';
            } else if (err.message.includes('timeout')) {
                errorMsg += '请求超时，请检查网络';
            } else if (err.message.includes('Network Error')) {
                errorMsg += '网络连接失败，请检查网络设置';
            } else {
                errorMsg += err.message || '未知错误';
            }

            setError(errorMsg);
            setErrorDetails(`错误详情: ${err.stack || JSON.stringify(err)}`);
            return null;
        } finally {
            setLoading(false);
        }
    }, [url, isValidUrl, checkAuthToken]);

    // 主加载逻辑
    useEffect(() => {
        const currentContainer = containerRef.current;
        let blobUrlCreatedByComponent = null;

        const load = async () => {
            blobUrlCreatedByComponent = await loadPdf();
        };

        load();

        return () => {
            if (currentContainer) {
                currentContainer.innerHTML = '';
            }
            // 只撤销组件内部创建的Blob URL
            if (blobUrlCreatedByComponent) {
                URL.revokeObjectURL(blobUrlCreatedByComponent);
                blobUrlCreatedByComponent = null;
            }
        };
    }, [loadPdf, reloadTrigger]);

    // 重新加载
    const handleReload = () => {
        setReloadTrigger(prev => prev + 1);
    };

    // 下载PDF
    const handleDownload = async () => {
        try {
            setLoading(true);
            message.info('正在准备下载文件...');

            if (!storagePath) {
                throw new Error('缺少文件存储路径');
            }

            // 使用downloadArchive函数下载文件
            const response = await downloadArchive(storagePath);

            if (!(response.data instanceof Blob)) {
                throw new Error('未获取到有效的文件数据');
            }

            // 为Blob添加.pdf扩展名，确保浏览器正确识别
            const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
            const downloadUrl = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');

            // 提取文件名
            let fileName = 'document';
            if (originalName) {
                fileName = originalName;
            } else if (url.lastIndexOf('/') > -1) {
                fileName = url.substring(url.lastIndexOf('/') + 1);
            }

            // 确保文件名有.pdf扩展名
            if (!fileName.toLowerCase().endsWith('.pdf')) {
                fileName += '.pdf';
            }

            a.href = downloadUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();

            // 清理
            setTimeout(() => {
                URL.revokeObjectURL(downloadUrl);
                document.body.removeChild(a);
            }, 100);

            message.success(`文件 "${fileName}" 开始下载`);
        } catch (err) {
            console.error('下载失败:', err);
            let errorMsg = '下载失败: ';
            if (err.message.includes('Network Error')) {
                errorMsg += '网络连接问题';
            } else {
                errorMsg += err.message || '未知错误';
            }
            message.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px 0' }}>
                <Spin size="large" tip="加载PDF文件中..." />
            </div>
        );
    }

    if (error) {
        return (
            <Alert
                message="PDF加载失败"
                description={
                    <>
                        <p>{error}</p>

                        {/* 显示诊断信息 */}
                        <div style={{ marginTop: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 4 }}>
                            <Text strong>诊断信息:</Text>
                            <ul style={{ marginTop: 8, paddingLeft: 20, fontSize: '0.9em' }}>
                                <li>URL: {isValidUrl(url) ? url : '无效URL'}</li>
                                <li>URL类型: {url?.startsWith('blob:') ? 'Blob URL' : '普通URL'}</li>
                                <li>认证状态: {checkAuthToken().valid ? '已登录' : '未登录/令牌无效'}</li>
                                <li>浏览器: {navigator.userAgent.split(')')[0] + ')'}</li>
                            </ul>
                        </div>

                        {/* 错误详情（可折叠） */}
                        <details style={{ marginTop: 12, fontSize: '0.8em', color: '#666' }}>
                            <summary>点击查看完整错误详情</summary>
                            <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                                {errorDetails}
                            </pre>
                        </details>

                        {/* 操作按钮 */}
                        <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <Button
                                icon={<ReloadOutlined />}
                                onClick={handleReload}
                            >
                                重新加载
                            </Button>
                            <Button
                                icon={<DownloadOutlined />}
                                onClick={handleDownload}
                                type="primary"
                            >
                                下载PDF
                            </Button>
                            {isValidUrl(url) && !url.startsWith('blob:') && (
                                <Button
                                    icon={<LinkOutlined />}
                                    onClick={openInNewTab}
                                    type="dashed"
                                >
                                    在新标签页打开
                                </Button>
                            )}
                            {url?.startsWith('blob:') && (
                                <Button
                                    icon={<LinkOutlined />}
                                    onClick={openInNewTab}
                                    type="dashed"
                                    disabled
                                    tooltip="Blob URL无法在新标签页中打开"
                                >
                                    Blob URL无法直接打开
                                </Button>
                            )}
                        </div>
                    </>
                }
                type="error"
                showIcon
                style={{ margin: '20px' }}
            />
        );
    }

    return (
        <div
            ref={containerRef}
            className="pdf-container"
            style={{
                maxHeight: '70vh',
                overflowY: 'auto',
                padding: '1rem'
            }}
        />
    );
};

export default PDFViewer;



