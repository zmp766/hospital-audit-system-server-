import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProjectListPage from '../pages/project/ProjectListPage';
import UserListPage from '../pages/user/UserListPage'; // 用户管理页面
import RuleListPage from '../pages/rule/RuleListPage';
import RuleCreatePage from '../pages/rule/RuleCreatePage';
import LoginPage from '../pages/login/LoginPage';
import ProtectedRoute from '../components/ProtectedRoute';
import DashBoardPage from "../pages/dashboard/DashBoardPage";
import ArchiveListPage from "../pages/archives/ArchiveListPage";
import ArchiveCategoryManagement from "../pages/archives/ArchiveCategoryManagement";
import ArchiveUploadPage from "../pages/archives/ArchiveUploadPage";
//import { useNavigate } from 'react-router-dom';
import ProjectCreatePage from '../pages/project/ProjectCreatePage';
import ProjectEditPage from '../pages/project/ProjectEditPage';
const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />

            {/* 受保护的路由 */}
            <Route path="/dashboard" element={
                <ProtectedRoute>
                    <DashBoardPage />
                </ProtectedRoute>
            } />

            <Route path="/projects" element={
                <ProtectedRoute>
                    <ProjectListPage />
                </ProtectedRoute>
            } />

            {/* 关键修复：添加用户管理和审计规则的路由配置 */}
            <Route path="/users" element={
                <ProtectedRoute>
                    <UserListPage />
                </ProtectedRoute>
            } />

            <Route path="/rules" element={
                <ProtectedRoute>
                    <RuleListPage />
                </ProtectedRoute>
            } />
            <Route path="/rules/new" element={
                <ProtectedRoute>
                    <RuleCreatePage />
                </ProtectedRoute>
            } />
            <Route path="/archives" element={
                <ArchiveListPage />} />
            <Route path="/archives/upload" element={
                <ArchiveUploadPage />} />
            <Route path="/archives/categories" element={
                <ArchiveCategoryManagement />} />

            {/* 默认路由跳转 */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
            <Route path="/projects/new" element={
                <ProtectedRoute>
                    <ProjectCreatePage />
                </ProtectedRoute>
            } />
            <Route path="/projects/edit/:id" element={
                <ProtectedRoute>
                    <ProjectEditPage />
                </ProtectedRoute>
            } />
        </Routes>
    );
};

export default AppRoutes;