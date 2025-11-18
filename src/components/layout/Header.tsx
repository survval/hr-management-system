'use client';

import React, { useEffect, useRef, useState } from 'react';
import { apiPost } from '@/utils/api';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Bell,
  Moon,
  Sun,
  ChevronDown,
  LogOut,
  User,
  Settings,
} from 'lucide-react';
import { NAVIGATION_ITEMS, Role } from '@/utils/mockData';
import { Navigation } from './Navigation';
import { useAuthUser } from '@/hooks/useAuthUser';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const router = useRouter();
  const { user, loading } = useAuthUser();

  const [currentTime, setCurrentTime] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const isAuthed = user.authenticated;
  const userName = user.name;
  const userRole = (user.role as Role | null) ?? null;

  const canSeeNotifications = (role: Role | null) =>
  role === 'SYSTEM_ENGINEER' || role === 'MANAGER';

  // Clock
  useEffect(() => {
    const timer = setInterval(
      () => setCurrentTime(new Date().toLocaleTimeString()),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  // Close user menu on outside click / ESC
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUserMenu(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await apiPost('/api/auth/logout');
    } catch {
      // ignore
    }
    setShowUserMenu(false);
    router.replace('/?tab=dashboard');
    // Refresh server-side data and notify client hooks to re-check auth state
    router.refresh();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-changed'));
    }
  };

  const handleLogin = () => {
    const next = `/?tab=${encodeURIComponent(activeTab || 'dashboard')}`;
    router.push(`/login?next=${encodeURIComponent(next)}`);
  };

  const goToAnchor = (id: string) => {
    // For now we are on '/', so this works fine
    router.push(`/#${id}`);
  };

  // Filter navigation items by role
  const appNavItems = isAuthed && userRole
    ? NAVIGATION_ITEMS.filter((item) =>
        item.allowedRoles.includes(userRole),
      )
    : [];

  const avatarSrc = '/avatar-placeholder.jpg';

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo + time */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Building2 className="w-8 h-8 text-blue-600" />
              <div className="text-xl font-bold text-blue-600">HRSystem</div>
            </div>
            <div className="hidden md:block text-sm text-gray-500">
              {currentTime}
            </div>
          </div>

          {/* CENTER: Marketing nav (logged out) OR App tabs (logged in) */}
          {isAuthed ? (
            <Navigation
              items={appNavItems}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              userRole={userRole}
            />
          ) : (
            <nav className="hidden md:flex items-center space-x-6 text-sm text-gray-600">
              <button
                onClick={() => goToAnchor('features')}
                className="hover:text-gray-900"
              >
                Features
              </button>
              <button
                onClick={() => goToAnchor('pricing')}
                className="hover:text-gray-900"
              >
                Pricing
              </button>
              <button
                onClick={() => goToAnchor('contact')}
                className="hover:text-gray-900"
              >
                Contact
              </button>
            </nav>
          )}

          {/* RIGHT: toggles + notifications + auth/user menu */}
          <div className="flex items-center space-x-3">
            {/* Dark mode toggle (local only for now) */}
            <button
              onClick={() => setIsDarkMode((v) => !v)}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {/* Notifications - only for logged-in users with permission */}
            {isAuthed && canSeeNotifications(userRole) && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications((v) => !v)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors relative"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    3
                  </span>
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {[
                        {
                          id: 1,
                          message: 'New leave request from John Doe',
                          time: '2 hours ago',
                        },
                        {
                          id: 2,
                          message: 'Equipment return reminder',
                          time: '4 hours ago',
                        },
                        {
                          id: 3,
                          message: 'Monthly report is ready',
                          time: '1 day ago',
                        },
                      ].map((n) => (
                        <div
                          key={n.id}
                          className="p-3 border-b border-gray-100 hover:bg-gray-50"
                        >
                          <p className="text-sm text-gray-800">{n.message}</p>
                          <p className="text-xs text-gray-500 mt-1">{n.time}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AUTH AREA */}
            {loading ? (
              <div className="text-xs text-gray-400">…</div>
            ) : isAuthed ? (
              // Logged in → avatar + dropdown menu
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setShowUserMenu((s) => !s)}
                  className="flex items-center gap-2 rounded-full hover:bg-gray-100 px-2 py-1"
                  aria-haspopup="menu"
                  aria-expanded={showUserMenu}
                >
                  <img
                    src={avatarSrc}
                    alt={userName ?? 'User'}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div className="hidden md:flex flex-col items-start leading-tight">
                    <span className="text-sm font-medium text-gray-900">
                      {userName ?? 'User'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {userRole ?? ''}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </button>

                {showUserMenu && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-lg z-[60] overflow-hidden"
                  >
                    <button
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => {
                        setShowUserMenu(false);
                        setActiveTab('profile');
                      }}
                      role="menuitem"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </button>
                    <button
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => {
                        setShowUserMenu(false);
                        setActiveTab('profile'); // or a dedicated "settings" tab later
                      }}
                      role="menuitem"
                    >
                      <Settings className="w-4 h-4" /> Settings
                    </button>
                    <div className="my-1 h-px bg-gray-100" />
                    <button
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      onClick={handleLogout}
                      role="menuitem"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Logged out → Login button (like other HR SaaS)
              <button
                onClick={handleLogin}
                className="rounded-lg bg-blue-600 text-white px-3 py-1 text-sm hover:bg-blue-700 transition"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};