import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, LayoutDashboard, Users, Settings, LogOut, Baby, Sparkles, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBaby } from '../context/BabyContext';
import { useTheme } from '../context/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { selectedBaby } = useBaby();
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { path: '/home', label: 'Home', icon: Home, hint: "A calm space for today's essentials." },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, hint: 'See patterns and trends.' },
    { path: '/profiles', label: 'Profiles', icon: Users, hint: "Switch between each baby's journey." },
    { path: '/settings', label: 'Settings', icon: Settings, hint: 'Fine-tune reminders and AI helpers.' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getBabyPhotoUrl = () => {
    if (selectedBaby?.photoUrl) {
      return `${API_URL}${selectedBaby.photoUrl}`;
    }
    return null;
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 navbar-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/home" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-[#7B6CFF]/20 to-[#A18CFF]/10 flex items-center justify-center border border-[#7B6CFF]/20">
                <Baby className="w-5 h-5 text-[#7B6CFF]" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-base text-text-secondary font-medium">Infantix</span>
                <span className="text-base font-semibold text-text-primary flex items-center gap-1">
                  Care+ <Sparkles className="w-3.5 h-3.5 text-[#7B6CFF]" />
                </span>
              </div>
            </Link>

            <div className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <div key={item.path} className="relative group">
                    <Link
                      to={item.path}
                      className={`pill-button flex items-center space-x-2 px-4 py-2 text-sm ${
                        isActive
                          ? 'bg-[#7B6CFF]/10 text-[#7B6CFF] border border-[#7B6CFF]/30'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface-light/50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                    <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity z-50">
                      <span className="text-xs px-3 py-2 rounded-xl bg-surface border border-border text-text-secondary whitespace-nowrap shadow-lg">
                        {item.hint}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-surface-light transition-colors border border-transparent hover:border-border"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#CFC7FF]" />
              ) : (
                <Moon className="w-4 h-4 text-[#7B6CFF]" />
              )}
            </button>

            {selectedBaby && (
              <Link
                to="/profiles"
                className="flex items-center space-x-2.5 px-3 py-1.5 rounded-[14px] bg-surface-light border border-border hover:border-[#7B6CFF]/30 transition-all"
              >
                {getBabyPhotoUrl() ? (
                  <img
                    src={getBabyPhotoUrl()!}
                    alt={selectedBaby.name}
                    className="w-7 h-7 rounded-lg object-cover"
                  />
                ) : (
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold text-white"
                    style={{ backgroundColor: selectedBaby.avatarColor || '#7B6CFF' }}
                  >
                    {selectedBaby.name.charAt(0)}
                  </div>
                )}
                <span className="text-sm text-text-primary font-medium hidden sm:block">{selectedBaby.name}</span>
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-3 py-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface-light transition-all border border-transparent hover:border-border"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;