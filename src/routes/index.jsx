import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// 导入页面组件
import UserListPage from '/../pages/user/UserListPage';
import ProjectListPage from '../pages/project/ProjectListPage';
import ArchiveListPage from '../pages/archives/ArchiveListPage';
import LoginPage from '../pages/auth/LoginPage'; // 添加LoginPage导入
import AccessDeniedPage from '../pages/error/AccessDeniedPage'; // 添加AccessDeniedPage导入
import ProjectFormPage from '../pages/project/ProjectFormPage';
import NotificationListPage from '../pages/notification/NotificationListPage';
import ReportListPage from '../pages/report/ReportListPage';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import UserListPage from '/../pages/user/UserListPage';
import UserDetailPage from '../pages/user/UserDetailPage';
// 权限控制组件
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/403" replace />
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* 公开路由 */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/403" element={<AccessDeniedPage />} />

      {/* 受保护路由 - 修正角色名称 */}
      <Route path="/users" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <UserListPage />
        </ProtectedRoute>
      } />

      <Route path="/projects" element={
        <ProtectedRoute allowedRoles={['admin', 'projectManager', 'auditDirector']}>
          <ProjectListPage />
        </ProtectedRoute>
      } />

      <Route path="/archives" element={
        <ProtectedRoute allowedRoles={['admin', 'archiveManager', 'auditDirector']}>
          <ArchiveListPage />
        </ProtectedRoute>
      } />

      {/* 其他路由也需要相应修正角色名称 */}
      <Route path="/projects/new" element={
        <ProtectedRoute allowedRoles={['admin', 'projectManager']}>
          <ProjectFormPage />
        </ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute allowedRoles={['admin', 'projectManager', 'auditDirector', 'user']}>
          <NotificationListPage />
        </ProtectedRoute>
      } />

      <Route path="/users" element={<UserListPage />} />
      <Route path="/users/:id" element={<UserDetailPage />} />
      <Route path="/users/edit/:id" element={<UserListPage editMode={true} />} />
      <Route path="/projects/edit/:id" element={
        <ProtectedRoute allowedRoles={['admin', 'projectManager']}>
          <ProjectFormPage />
        </ProtectedRoute>
      } />
      <Route path="/reports" element={
        <ProtectedRoute allowedRoles={['admin', 'projectManager', 'auditor']}>
          <ReportListPage />
        </ProtectedRoute>
      } />
    </Routes>
  );
};


// 添加到现有的路由配置中


// 在Routes组件中添加

export default AppRoutes;