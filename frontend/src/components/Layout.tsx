import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../app/store';
import { logout } from '../features/authSlice';
import { BarChart3, Users, FileText, Send, ShieldCheck, LogOut, Mail } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useSelector((s: RootState) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', label: 'Analytics', icon: BarChart3 },
    { path: '/contacts', label: 'Contacts', icon: Users },
    { path: '/templates', label: 'Templates', icon: FileText },
    { path: '/campaigns', label: 'Campaigns', icon: Send },
  ];

  if (user?.role === 'ROLE_ADMIN') {
    navItems.push({ path: '/admin', label: 'Admin Panel', icon: ShieldCheck });
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-indigo-950 text-white flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-2.5 text-xl font-bold mb-8">
            <Mail className="w-7 h-7 text-indigo-400" />
            <span>CampaignPro</span>
          </div>
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                    active ? 'bg-indigo-600 text-white' : 'text-indigo-200 hover:bg-indigo-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="border-t border-indigo-800 pt-4">
          <div className="text-sm font-medium">{user?.name}</div>
          <div className="text-xs text-indigo-300 mb-3">{user?.email}</div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-indigo-900 hover:bg-rose-600 py-2 rounded-lg text-sm transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
