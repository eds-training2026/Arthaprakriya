/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { AdminRoute } from './components/guards/AdminRoute';

import { UserLayout } from './components/layouts/UserLayout';
import { AuthLayout } from './components/layouts/AuthLayout';
import { AdminLayout } from './components/layouts/AdminLayout';
import { StudentDashboardLayout } from './components/layouts/StudentDashboardLayout';

import { Home } from './pages/Home';
import { About } from './pages/About';
import { Consultancy } from './pages/Consultancy';
import { Colleges } from './pages/Colleges';
import { CollegeDetail } from './pages/CollegeDetail';
import { CompareColleges } from './pages/CompareColleges';
import { ProgramLanding } from './pages/ProgramLanding';
import { ExamsHub } from './pages/ExamsHub';
import { Counsellors } from './pages/Counsellors';
import { Blogs } from './pages/Blogs';
import { BlogDetail } from './pages/BlogDetail';
import { Contact } from './pages/Contact';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { AdminLogin } from './pages/AdminLogin';

// Student Dashboard pages
import { DashboardProfile } from './pages/dashboard/DashboardProfile';
import { SavedColleges } from './pages/dashboard/SavedColleges';
import { MyEnquiries } from './pages/dashboard/MyEnquiries';
import { Notifications } from './pages/dashboard/Notifications';

// Admin pages
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminColleges } from './pages/admin/AdminColleges';
import { AdminPrograms } from './pages/admin/AdminPrograms';
import { AdminPartners } from './pages/admin/AdminPartners';
import { AdminCounsellors } from './pages/admin/AdminCounsellors';
import { AdminExams } from './pages/admin/AdminExams';
import { AdminBlogs } from './pages/admin/AdminBlogs';
import { AdminStudents } from './pages/admin/AdminStudents';
import { AdminEnquiries } from './pages/admin/AdminEnquiries';
import { AdminNotifications } from './pages/admin/AdminNotifications';
import { AdminSettings } from './pages/admin/AdminSettings';

import { FloatingContactButtons } from './components/common/FloatingContactButtons';
import { CompareBar } from './components/common/CompareBar';
import { CallbackModal } from './components/common/ApplyModal';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CompareProvider>
          <Routes>
            {/* Public & Main Site Routes */}
            <Route element={<UserLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/consultancy" element={<Consultancy />} />
              <Route path="/colleges" element={<Colleges />} />
              <Route path="/colleges/:id" element={<CollegeDetail />} />
              <Route path="/compare" element={<CompareColleges />} />
              <Route path="/programs/:category" element={<ProgramLanding />} />
              <Route path="/exams" element={<ExamsHub />} />
              <Route path="/exams/results" element={<ExamsHub />} />
              <Route path="/exams/alerts" element={<ExamsHub />} />
              <Route path="/exams/mock-sessions" element={<ExamsHub />} />
              <Route path="/counsellors" element={<Counsellors />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blogs/:slug" element={<BlogDetail />} />
              <Route path="/institute" element={<Navigate to="/colleges" replace />} />
              <Route path="/courses" element={<Navigate to="/colleges" replace />} />
              <Route path="/courses/:id" element={<Navigate to="/colleges" replace />} />
              <Route path="/contact" element={<Contact />} />
            </Route>

            {/* Protected Student Dashboard Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<StudentDashboardLayout />}>
                <Route path="/dashboard" element={<Navigate to="/dashboard/enquiries" replace />} />
                <Route path="/dashboard/profile" element={<DashboardProfile />} />
                <Route path="/dashboard/saved-colleges" element={<SavedColleges />} />
                <Route path="/dashboard/saved-courses" element={<Navigate to="/dashboard/saved-colleges" replace />} />
                <Route path="/dashboard/enquiries" element={<MyEnquiries />} />
                <Route path="/dashboard/notifications" element={<Notifications />} />
              </Route>
            </Route>

            {/* Auth Layout Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/admin/login" element={<AdminLogin />} />
            </Route>

            {/* Admin Routes with AdminRoute guard and AdminLayout */}
            <Route element={<AdminRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<AdminOverview />} />
                <Route path="/admin/colleges" element={<AdminColleges />} />
                <Route path="/admin/programs" element={<AdminPrograms />} />
                <Route path="/admin/courses" element={<Navigate to="/admin/programs" replace />} />
                <Route path="/admin/partners" element={<AdminPartners />} />
                <Route path="/admin/counsellors" element={<AdminCounsellors />} />
                <Route path="/admin/exams" element={<AdminExams />} />
                <Route path="/admin/blogs" element={<AdminBlogs />} />
                <Route path="/admin/students" element={<AdminStudents />} />
                <Route path="/admin/enquiries" element={<AdminEnquiries />} />
                <Route path="/admin/notifications" element={<AdminNotifications />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
              </Route>
            </Route>
          </Routes>
          <CompareBar />
          <CallbackModal />
          <FloatingContactButtons />
        </CompareProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
