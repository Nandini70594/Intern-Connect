import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import StudentSkills from "./pages/student/StudentSkills";
import BrowseInternships from "./pages/student/BrowseInternships";
import MyApplications from "./pages/student/MyApplications";
import MatchedInternships from "./pages/student/MatchedInternships";
import InternshipTestPage from "./pages/student/InternshipTestPage";
import AddEditTestPage from "./pages/company/AddEditTestPage";
import ForgotPassword from './pages/ForgotPassword';

import CompanyDashboard from "./pages/company/CompanyDashboard";
import PostInternship from "./pages/company/PostInternship";
import ViewApplications from "./pages/company/ViewApplications";
import MatchedStudents from "./pages/company/MatchedStudents";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Student Routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/skills"
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentSkills />
                </ProtectedRoute>
              }
            />
            <Route
              path="/internships/:id/test"
              element={
                <ProtectedRoute requiredRole="student">
                  <InternshipTestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/internships"
              element={
                <ProtectedRoute requiredRole="student">
                  <BrowseInternships />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/applications"
              element={
                <ProtectedRoute requiredRole="student">
                  <MyApplications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/matches"
              element={
                <ProtectedRoute requiredRole="student">
                  <MatchedInternships />
                </ProtectedRoute>
              }
            />

            {/* Company Routes */}
            <Route
              path="/company/dashboard"
              element={
                <ProtectedRoute requiredRole="company">
                  <CompanyDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/company/post"
              element={
                <ProtectedRoute requiredRole="company">
                  <PostInternship />
                </ProtectedRoute>
              }
            />
            <Route
              path="/company/applications"
              element={
                <ProtectedRoute requiredRole="company">
                  <ViewApplications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/company/matches"
              element={
                <ProtectedRoute requiredRole="company">
                  <MatchedStudents />
                </ProtectedRoute>
              }
            />

            {/* CORRECTED: Added both Add Test and Edit Test routes */}
            <Route
              path="/company/internships/:id/add-test"
              element={
                <ProtectedRoute requiredRole="company">
                  <AddEditTestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/company/internships/:id/edit-test"
              element={
                <ProtectedRoute requiredRole="company">
                  <AddEditTestPage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
