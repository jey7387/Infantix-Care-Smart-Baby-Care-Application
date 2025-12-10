import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, LayoutDashboard, Users, Settings, LogOut, Baby, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBaby } from '../context/BabyContext';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { selectedBaby } = useBaby();

  const navItems = [
    { path: '/', label: 'Home', icon: Home, hint: 'A calm space for today’s essentials.' },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, hint: 'See patterns and trends.' },
    { path: '/profiles', label: 'Profiles', icon: Users, hint: 'Switch between each baby’s journey.' },
    { path: '/settings', label: 'Settings', icon: Settings, hint: 'Fine-tune reminders and AI helpers.' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-primary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
              <Baby className="w-5 h-5 text-primary" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-base text-text-secondary">Infantix</span>
              <span className="text-lg font-semibold text-text-primary flex items-center gap-1">
                Care+ <Sparkles className="w-4 h-4 text-primary" />
              </span>
            </div>
          </Link>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center space-x-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <div key={item.path} className="relative group">
                  <Link
                    to={item.path}
                    className={`pill-button flex items-center space-x-2 px-4 py-2 border ${
                      isActive
                        ? 'border-primary/70 bg-primary/15 text-primary shadow-primary/30'
                        : 'border-transparent text-text-secondary hover:text-text-primary hover:border-primary/40 hover:bg-background-light/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                  <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs px-3 py-2 rounded-xl bg-background-light/90 border border-primary/30 text-text-secondary shadow-lg shadow-primary/10 whitespace-nowrap">
                      {item.hint}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Selected Baby */}
            {selectedBaby && (
              <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30">
                <div
                  className="w-7 h-7 rounded-full border border-primary/40"
                  style={{ backgroundColor: selectedBaby.avatarColor || '#22d3ee' }}
                />
                <span className="text-sm text-text-primary font-medium">{selectedBaby.name}</span>
              </div>
            )}

            {/* User Menu */}
            <div className="flex items-center space-x-2">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                <span className="text-sm text-primary font-semibold">
                  {user?.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full hover:bg-background-light/60 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4 text-text-secondary" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

