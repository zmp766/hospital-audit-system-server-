// src/api/projectApi.js
import request from './request'; // 使用统一的request实例

// 获取所有项目
export const getProjects = async () => {
    const response = await request.get('/projects');
    return response.data;
};

// 获取单个项目详情
export const getProjectById = async (id) => {
    const response = await request.get(`/projects/${id}`);
    return response.data;
};

// 创建新项目
export const createProject = async (projectData) => {
    const response = await request.post('/projects', projectData);
    return response.data;
};

// 更新项目
export const updateProject = async (id, projectData) => {
    const response = await request.put(`/projects/${id}`, projectData);
    return response.data;
};

// 删除项目
export const deleteProject = async (id) => {
    const response = await request.delete(`/projects/${id}`);
    return response.data;
};

// 获取项目关联的审计日志
export const getProjectAuditLogs = async (projectId) => {
    const response = await request.get(`/auditlogs?projectId=${projectId}`);
    return response.data;
};