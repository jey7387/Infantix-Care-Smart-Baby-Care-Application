import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { BabyProvider } from './context/BabyContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Feeding from './pages/Feeding';
import Diaper from './pages/Diaper';
import Sleep from './pages/Sleep';
import CryAnalyzer from './pages/CryAnalyzer';
import Growth from './pages/Growth';
import Vaccinations from './pages/Vaccinations';
import Guide from './pages/Guide';
import Reminders from './pages/Reminders';
import Profiles from './pages/Profiles';
import Settings from './pages/Settings';
import Milestones from './pages/Milestones';
import Reports from './pages/Reports';
import Moments from './pages/Moments';
import Login from './pages/Login';
import Register from './pages/Register';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <ThemeProvider>
          <AuthProvider>
            <BabyProvider>
              <div className="min-h-screen bg-background">
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <Navigate to="/home" replace />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/home"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Home />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/feeding"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Feeding />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/diaper"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Diaper />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/sleep"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Sleep />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/cry-analyzer"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <CryAnalyzer />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/growth"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Growth />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/vaccinations"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Vaccinations />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/guide"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Guide />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/reminders"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Reminders />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profiles"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Profiles />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Settings />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/milestones"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Milestones />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/reports"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Reports />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/moments"
                    element={
                      <ProtectedRoute>
                        <Navbar />
                        <Moments />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <ProtectedRoute>
                        <Navigate to="/home" replace />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </div>
            </BabyProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;