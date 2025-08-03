import request from './request';

/**
 * 获取档案列表
 * @param {Object} params - 查询参数
 * @param {string} params.keyword - 搜索关键词
 * @param {string} params.categoryId - 分类ID
 * @param {string} params.status - 状态
 * @param {string} [params.startDate] - 开始日期（YYYY-MM-DD）
 * @param {string} [params.endDate] - 结束日期（YYYY-MM-DD）
 * @param {string} [params.uploaderId] - 上传人ID
 * @returns {Promise}
 */
export const getArchives = (params) => {
  console.log('准备发送筛选请求:', params);
  return request.get('/archives', { params });

};

/**
 * 上传档案
 * @param {FormData} formData - 包含文件和表单数据的FormData对象
 * @returns {Promise}
 */
export const uploadArchive = (formData) => {
  return request.post('/archives', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

/**
 * 更新档案状态（接收/退回）
 * @param {string} id - 档案ID
 * @param {Object} data - 更新数据
 * @param {string} data.status - 新状态（accepted/rejected）
 * @param {string} [data.rejectReason] - 退回理由（状态为rejected时必填）
 * @returns {Promise}
 */
export const updateArchiveStatus = (id, data) => {
  return request.put(`/archives/${id}/status`, data);
};

/**
 * 下载档案文件
 * @param {string} storagePath - 档案存储路径
 * @returns {Promise<Blob>} - 文件blob对象
 */
export const downloadArchive = (storagePath) => {
  // 将Windows反斜杠转换为URL斜杠
  let normalizedPath = storagePath.replace(/\\/g, '/');
  
  // 使用相对路径，让request.js处理baseURL
  // 注意：不添加文件扩展名，因为后端存储的文件没有扩展名
  return request.get(normalizedPath, {
    responseType: 'blob', // 重要：指定响应类型为blob
  });
};

/**
 * 预览档案文件
 * @param {string} storagePath - 档案存储路径
 * @returns {Promise<Blob>} - 文件blob对象
 */
export const previewArchive = (storagePath) => {
  // 将Windows反斜杠转换为URL斜杠
  let normalizedPath = storagePath.replace(/\\/g, '/');
  
  // 使用相对路径，让request.js处理baseURL
  // 注意：不添加文件扩展名，因为后端存储的文件没有扩展名
  return request.get(normalizedPath, {
    responseType: 'blob', // 重要：指定响应类型为blob
  });
};

/**
 * 删除档案
 * @param {string} id - 档案ID
 * @returns {Promise}
 */
export const deleteArchive = (id) => {
  return request.delete(`/archives/${id}`);
};

/**
 * 获取档案详情
 * @param {string} id - 档案ID
 * @returns {Promise}
 */
export const getArchiveDetail = (id) => {
  return request.get(`/archives/${id}`);
};