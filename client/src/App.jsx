import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Public pages
import Login from './pages/Login';
import ChangePassword from './pages/ChangePassword';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import CheckpointDetail from './pages/student/CheckpointDetail';
import CheckpointsList from './pages/student/CheckpointsList';
import MySubmissions from './pages/student/MySubmissions';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ImportStudents from './pages/admin/ImportStudents';
import VerificationQueue from './pages/admin/VerificationQueue';
import StudentDetail from './pages/admin/StudentDetail';
import Shortlist from './pages/admin/Shortlist';
import AuditLog from './pages/admin/AuditLog';
import ManageDeadlines from './pages/admin/ManageDeadlines';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30000,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/change-password" element={<ChangePassword />} />

            {/* Student routes */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="checkpoints" element={<CheckpointsList />} />
              <Route path="checkpoints/:code" element={<CheckpointDetail />} />
              <Route path="submissions" element={<MySubmissions />} />
            </Route>

            {/* Admin routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="import" element={<ImportStudents />} />
              <Route path="queue" element={<VerificationQueue />} />
              <Route path="students/:id" element={<StudentDetail />} />
              <Route path="shortlist" element={<Shortlist />} />
              <Route path="audit-logs" element={<AuditLog />} />
              <Route path="deadlines" element={<ManageDeadlines />} />
            </Route>

            {/* Default redirect */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
