import { Routes, Route } from "react-router-dom";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ResetPassword from "@/pages/ResetPassword";
import Onboarding from "@/pages/Onboarding";
import Profile from "@/pages/Profile";
import AnalyzeJob from "@/pages/AnalyzeJob";
import JobDetail from "@/pages/JobDetail";
import Resumes from "@/pages/Resumes";
import ResumeEditor from "@/pages/ResumeEditor";
import Recommendations from "@/pages/Recommendations";
import Assistant from "@/pages/Assistant";
import EmailOpportunities from "@/pages/EmailOpportunities";
import PagePlaceholder from "@/pages/PagePlaceholder";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

// Phase 1–2 built the landing page. Phase 3–4 adds real auth (login/register/
// reset/Google OAuth) and the onboarding wizard, both wired to Supabase and
// gated behind ProtectedRoute where the spec requires a session. Every other
// route stays a placeholder until its phase.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <PagePlaceholder title="Dashboard" phase="Phase 21" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analyze-job"
        element={
          <ProtectedRoute>
            <AnalyzeJob />
          </ProtectedRoute>
        }
      />
      <Route
        path="/job/:id"
        element={
          <ProtectedRoute>
            <JobDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resumes"
        element={
          <ProtectedRoute>
            <Resumes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resume/:id"
        element={
          <ProtectedRoute>
            <ResumeEditor />
          </ProtectedRoute>
        }
      />
      <Route
        path="/skill-gaps"
        element={
          <ProtectedRoute>
            <PagePlaceholder title="Skill gaps" phase="Phase 9" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/learning-plan"
        element={
          <ProtectedRoute>
            <PagePlaceholder title="Learning plan" phase="Phase 9" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs"
        element={
          <ProtectedRoute>
            <Recommendations />
          </ProtectedRoute>
        }
      />
      <Route
        path="/email-opportunities"
        element={
          <ProtectedRoute>
            <EmailOpportunities />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assistant"
        element={
          <ProtectedRoute>
            <Assistant />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <PagePlaceholder title="Settings" phase="Phase 17" />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
