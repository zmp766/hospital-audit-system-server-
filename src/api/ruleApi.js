import request from './request';

// 创建审计规则
export const createAuditRule = (data) => {
  return request.post('/rules', data);
};

// 获取审计规则列表
export const getAuditRules = (params) => {
  return request.get('/rules', { params });
};

// 获取单个审计规则
export const getAuditRule = (id) => {
  return request.get(`/rules/${id}`);
};

// 更新审计规则
export const updateAuditRule = (id, data) => {
  return request.put(`/rules/${id}`, data);
};

// 删除审计规则
export const deleteAuditRule = (id) => {
  return request.delete(`/rules/${id}`);
};