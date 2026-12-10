import { ReactElement } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import AdminLayout from '../layouts/AdminLayout';
import Dashboard from '../pages/Dashboard';
import Departments from '../pages/Departments';
import Employees from '../pages/Employees';
import LeaveHistory from '../pages/LeaveHistory';
import LeaveRequests from '../pages/LeaveRequests';
import LeaveTypes from '../pages/LeaveTypes';
import Login from '../pages/Login';
import NotFound from '../pages/NotFound';
import Profile from '../pages/Profile';
import { useAppSelector } from '../redux/hooks';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  children: ReactElement;
  allowedRoles?: UserRole[];
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { accessToken, user } = useAppSelector((state) => state.auth);
  const savedToken = localStorage.getItem('accessToken');

  if (!accessToken && !savedToken) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && (!user?.role || !allowedRoles.includes(user.role))) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

interface PublicRouteProps {
  children: ReactElement;
}

function PublicRoute({ children }: PublicRouteProps) {
  const token = useAppSelector((state) => state.auth.accessToken);
  const savedToken = localStorage.getItem('accessToken');

  return token || savedToken ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />

          <Route
            path="/employees"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <Employees />
              </ProtectedRoute>
            }
          />
          <Route
            path="/departments"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <Departments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leave-types"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <LeaveTypes />
              </ProtectedRoute>
            }
          />

          <Route path="/leave-requests" element={<LeaveRequests />} />
          <Route path="/leave-history" element={<LeaveHistory />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
