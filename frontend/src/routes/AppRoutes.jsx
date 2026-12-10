import {BrowserRouter,Routes,Route,Navigate,} from 'react-router-dom';
import { useSelector } from 'react-redux';

import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import AdminLayout from '../layouts/AdminLayout';
import Employees from '../pages/Employees';
import Departments from '../pages/Departments';
import LeaveTypes from '../pages/LeaveTypes';
import LeaveRequests from '../pages/LeaveRequests';
import LeaveHistory from '../pages/LeaveHistory';
import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';

function ProtectedRoute({ children, allowedRoles }) {
  const { accessToken, user } = useSelector((state) => state.auth);
  const savedToken = localStorage.getItem('accessToken');

  if (!accessToken && !savedToken) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const token = useSelector((state) => state.auth.accessToken);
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
