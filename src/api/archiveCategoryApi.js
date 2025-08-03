import request from './request';

/**
 * 获取所有档案分类
 * @returns {Promise}
 */
export const getArchiveCategories = () => {
  return request.get('/archive-categories');
};

/**
 * 创建档案分类
 * @param {Object} data - 分类数据
 * @param {string} data.name - 分类名称
 * @param {string} [data.description] - 分类描述
 * @param {string} [data.parentId] - 父分类ID（顶级分类为null）
 * @param {boolean} [data.isImportant] - 是否为重要档案
 * @returns {Promise}
 */
export const createArchiveCategory = (data) => {
  return request.post('/archive-categories', data);
};

/**
 * 更新档案分类
 * @param {string} id - 分类ID
 * @param {Object} data - 分类数据
 * @param {string} [data.name] - 分类名称
 * @param {string} [data.description] - 分类描述
 * @param {string} [data.parentId] - 父分类ID
 * @param {boolean} [data.isImportant] - 是否为重要档案
 * @returns {Promise}
 */
export const updateArchiveCategory = (id, data) => {
  return request.put(`/archive-categories/${id}`, data);
};

/**
 * 删除档案分类
 * @param {string} id - 分类ID
 * @returns {Promise}
 */
export const deleteArchiveCategory = (id) => {
  return request.delete(`/archive-categories/${id}`);
};

/**
 * 获取单个分类详情
 * @param {string} id - 分类ID
 * @returns {Promise}
 */
export const getArchiveCategoryDetail = (id) => {
  return request.get(`/archive-categories/${id}`);
};