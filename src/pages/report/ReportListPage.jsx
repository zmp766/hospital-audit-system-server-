import React, { useState, useEffect } from 'react';
import { Table, Button, message, Card } from 'antd';
import { FileOutlined, DownloadOutlined } from '@ant-design/icons';
import request from '../../api/request';

const ReportListPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // 获取报告列表
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const response = await request.get('/reports');
        setReports(response.data || []);
      } catch (error) {
        message.error('获取报告失败');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  // 导出报告为PDF
  const exportReport = async (id, title) => {
    try {
      setLoading(true);
      const response = await request.get(`/reports/${id}/export`, {
        responseType: 'blob', // 重要：设置响应类型为blob
      });

      // 创建下载链接
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title || 'report'}.pdf`);
      document.body.appendChild(link);
      link.click();

      // 清理
      link.remove();
      window.URL.revokeObjectURL(url);

      message.success('报告导出成功');
    } catch (error) {
      message.error('导出失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 表格列配置
  const columns = [
    // ... 其他列配置 ...
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button
          type="primary"
          icon={<DownloadOutlined />}
          onClick={() => exportReport(record._id, record.title)}
        >
          导出PDF
        </Button>
      ),
    },
  ];

  return (
    <Card title="审计报告列表">
      <Table
        columns={columns}
        dataSource={reports}
        loading={loading}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
      />
    </Card>
  );
};

export default ReportListPage;