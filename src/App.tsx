/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { AdminRoute } from './components/guards/AdminRoute';

import { UserLayout } from './components/layouts/UserLayout';
import { AuthLayout } from './components/layouts/AuthLayout';
import { AdminLayout } from './components/layouts/AdminLayout';
import { StudentDashboardLayout } from './components/layouts/StudentDashboardLayout';

import { Home } from './pages/Home';
import { About } from './pages/About';
import { Consultancy } from './pages/Consultancy';
import { Institute } from './pages/Institute';
import { Colleges } from './pages/Colleges';
import { CollegeDetail } from './pages/CollegeDetail';
import { Courses } from './pages/Courses';
import { CourseDetail } from './pages/CourseDetail';
import { Contact } from './pages/Contact';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { AdminLogin } from './pages/AdminLogin';

// Student Dashboard pages
import { DashboardHome } from './pages/dashboard/DashboardHome';
import { DashboardProfile } from './pages/dashboard/DashboardProfile';
import { SavedColleges } from './pages/dashboard/SavedColleges';
import { SavedCourses } from './pages/dashboard/SavedCourses';
import { MyEnquiries } from './pages/dashboard/MyEnquiries';
import { Notifications } from './pages/dashboard/Notifications';

// Admin pages
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminColleges } from './pages/admin/AdminColleges';
import { AdminCourses } from './pages/admin/AdminCourses';
import { AdminStudents } from './pages/admin/AdminStudents';
import { AdminEnquiries } from './pages/admin/AdminEnquiries';
import { AdminNotifications } from './pages/admin/AdminNotifications';
import { AdminSettings } from './pages/admin/AdminSettings';
import { FloatingContactButtons } from './components/common/FloatingContactButtons';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public & Main Site Routes */}
          <Route element={<UserLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/consultancy" element={<Consultancy />} />
            <Route path="/colleges" element={<Colleges />} />
            <Route path="/colleges/:id" element={<CollegeDetail />} />
            <Route path="/institute" element={<Institute />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Protected Student Dashboard Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<StudentDashboardLayout />}>
              <Route path="/dashboard" element={<DashboardHome />} />
              <Route path="/dashboard/profile" element={<DashboardProfile />} />
              <Route path="/dashboard/saved-colleges" element={<SavedColleges />} />
              <Route path="/dashboard/saved-courses" element={<SavedCourses />} />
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
              <Route path="/admin/courses" element={<AdminCourses />} />
              <Route path="/admin/students" element={<AdminStudents />} />
              <Route path="/admin/enquiries" element={<AdminEnquiries />} />
              <Route path="/admin/notifications" element={<AdminNotifications />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
            </Route>
          </Route>
        </Routes>
        <FloatingContactButtons />
      </AuthProvider>
    </BrowserRouter>
  );
}
