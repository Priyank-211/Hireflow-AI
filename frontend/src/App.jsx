import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import AIScreening from "./pages/AIScreening";
import JobPosting from "./pages/JobPosting";
import Candidates from "./pages/Candidates";
import Analytics from "./pages/Analytics";
import BrowseJobs from "./pages/BrowseJobs";
import MyApplications from "./pages/MyApplications";
import AIReport from "./pages/AIReport";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-screening"
        element={
          <ProtectedRoute>
            <AIScreening />
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-posting"
        element={
          <ProtectedRoute>
            <JobPosting />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidates"
        element={
          <ProtectedRoute>
            <Candidates />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/browse-jobs"
        element={
          <ProtectedRoute>
            <BrowseJobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-applications"
        element={
          <ProtectedRoute>
            <MyApplications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-report/:id"
        element={
          <ProtectedRoute>
            <AIReport />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
