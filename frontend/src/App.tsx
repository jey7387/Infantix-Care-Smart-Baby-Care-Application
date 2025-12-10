import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BabyProvider } from './context/BabyContext';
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
import Login from './pages/Login';
import Register from './pages/Register';
import FloatingAssistant from './components/FloatingAssistant';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BabyProvider>
          <div className="min-h-screen bg-background">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <Navbar />
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/feeding" element={<Feeding />} />
                      <Route path="/diaper" element={<Diaper />} />
                      <Route path="/sleep" element={<Sleep />} />
                      <Route path="/cry-analyzer" element={<CryAnalyzer />} />
                      <Route path="/growth" element={<Growth />} />
                      <Route path="/vaccinations" element={<Vaccinations />} />
                      <Route path="/guide" element={<Guide />} />
                      <Route path="/reminders" element={<Reminders />} />
                      <Route path="/profiles" element={<Profiles />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                    <FloatingAssistant />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </div>
        </BabyProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

