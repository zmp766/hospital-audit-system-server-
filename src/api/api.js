// 修正导入路径
import request from '../utils/request';

// 用户API
export const getUserById = async (id) => {
  try {
    return await request.get(`/users/${id}`);
  } catch (error) {
    throw error.message || '获取用户失败';
  }
};

export const getUsers = async (page = 1, limit = 10, department = '') => {
  try {
    return await request.get(`/users?page=${page}&limit=${limit}${department ? `&department=${department}` : ''}`);
  } catch (error) {
    throw error.message || '获取用户列表失败';
  }
};

// ... 其他API方法也需要类似修改，使用request实例并移除/api前缀 ...

export default request; // 导出request实例