// 修复：添加缺失的React导入
import React, { useState, useEffect } from 'react';
import { Spin, message, Button } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import request from '../../api/request';

const ImageViewer = ({ url }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [imageUrl, setImageUrl] = useState('');

    // 定义loadImage函数
    const loadImage = async () => {
        try {
            setLoading(true);
            setError(false);

            if (!url) {
                throw new Error('图片URL为空');
            }

            // 如果是Blob URL（包含带扩展名的情况），直接使用
            if (url.includes('blob:')) {
                setImageUrl(url);
            } else {
                // 提取相对路径，避免URL重复拼接
                const getRelativePath = (url) => {
                    if (!url) return '';
                    const baseUrl = request.defaults.baseURL;
                    if (url.startsWith(baseUrl)) {
                        return url.substring(baseUrl.length);
                    }
                    return url;
                };

                const relativeUrl = getRelativePath(url);
                const response = await request.get(relativeUrl, {
                    responseType: 'blob',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                // 验证response.data是否为有效的Blob对象
                if (!(response.data instanceof Blob)) {
                    throw new Error('返回数据不是有效的Blob对象');
                }

                const blobUrl = URL.createObjectURL(response.data);
                setImageUrl(blobUrl);
            }
        } catch (err) {
            console.error('图片加载失败:', err);
            setError(true);
            message.error(`图片加载失败: ${err.message || '未知错误'}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadImage();

        return () => {
            if (imageUrl && !imageUrl.includes('blob:')) {
                URL.revokeObjectURL(imageUrl);
            }
        };
    }, [url]);

    // 定义handleReload函数
    const handleReload = () => {
        if (imageUrl && !imageUrl.includes('blob:')) {
            URL.revokeObjectURL(imageUrl);
            setImageUrl('');
        }
        // 重新加载图片
        loadImage();
    };

    // handleReload函数使用的loadImage已在组件顶部定义
    // 此处无需重复定义

    

    // 清理函数：在组件卸载或URL变化时释放Blob URL
    useEffect(() => {
        return () => {
            if (imageUrl && !imageUrl.includes('blob:')) {
                URL.revokeObjectURL(imageUrl);
            }
        };
    }, [imageUrl]);

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: 50 }}>
                <Spin size="large" />
                <p style={{ marginTop: 16 }}>加载图片中...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ textAlign: 'center', padding: 50 }}>
                <p style={{ color: 'red', marginBottom: 16 }}>无法加载图片</p>
                <Button
                    icon={<ReloadOutlined />}
                    onClick={handleReload}
                    type="primary"
                >
                    重新加载
                </Button>
            </div>
        );
    }

    return (
        <div style={{ textAlign: 'center' }}>
            <img
                src={imageUrl}
                alt="档案图片预览"
                style={{
                    maxWidth: '100%',
                    maxHeight: '70vh',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    borderRadius: 4
                }}
                onError={() => {
                    setError(true);
                    message.error('图片加载失败');
                }}
            />
        </div>
    );
};

export default ImageViewer;
