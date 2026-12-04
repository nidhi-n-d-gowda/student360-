import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import StudentsPage from './pages/students/StudentsPage';
import AttendancePage from './pages/attendance/AttendancePage';
import TimetablePage from './pages/timetable/TimetablePage';
import FeesPage from './pages/fees/FeesPage';
import ResultsPage from './pages/results/ResultsPage';
import ActivitiesPage from './pages/activities/ActivitiesPage';
import MentorsPage from './pages/mentors/MentorsPage';
import LeavesPage from './pages/leave/LeavesPage';
import AnnouncementsPage from './pages/calendar/AnnouncementsPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="students" element={<StudentsPage />} />
              <Route path="attendance" element={<AttendancePage />} />
              <Route path="timetable" element={<TimetablePage />} />
              <Route
                path="fees"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <FeesPage />
                  </ProtectedRoute>
                }
              />
              <Route path="results" element={<ResultsPage />} />
              <Route path="activities" element={<ActivitiesPage />} />
              <Route path="mentors" element={<MentorsPage />} />
              <Route path="leaves" element={<LeavesPage />} />
              <Route path="announcements" element={<AnnouncementsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
