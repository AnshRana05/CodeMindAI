import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiGrid, FiClock, FiBookmark, FiHelpCircle, FiSettings, FiLogIn, FiLogOut, FiCode, FiChevronLeft, FiChevronRight, FiMenu, FiX } from 'react-icons/fi';
import useStore from '../../store';

const navItems = [
  { to: '/dashboard', icon: FiGrid, label: 'Dashboard' },
  { to: '/history', icon: FiClock, label: 'History' },
  { to: '/notes', icon: FiBookmark, label: 'Saved Notes' },
  { to: '/interview', icon: FiHelpCircle, label: 'Interview Q&A' },
  { to: '/settings', icon: FiSettings, label: 'Settings' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarOpen, toggleSidebar, toggleMobileSidebar, mobileSidebarOpen, isAuthenticated, username, logout } = useStore();

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={toggleMobileSidebar}
        className="fixed top-3 left-3 z-50 lg:hidden w-9 h-9 rounded-xl bg-surface-900/90 backdrop-blur-xl border border-surface-700/60 flex items-center justify-center text-gray-400 hover:text-gray-200 transition-all shadow-lg"
      >
        {mobileSidebarOpen ? <FiX className="text-sm" /> : <FiMenu className="text-sm" />}
      </button>

      {/* Desktop sidebar */}
      <motion.aside
        className="hidden lg:flex h-screen bg-surface-900/95 backdrop-blur-xl border-r border-surface-700/60 flex-col flex-shrink-0 relative z-50 shadow-2xl shadow-black/20"
        animate={{ width: sidebarOpen ? 260 : 64 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
      {/* Accent gradient line at top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-accent-blue via-accent-purple to-transparent" />

      {/* Logo */}
      <div className="flex items-center h-14 px-4 border-b border-surface-700/50 flex-shrink-0 relative">
        <AnimatePresence mode="wait">
          {sidebarOpen ? (
            <motion.div key="logo-expanded" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 flex items-center justify-center shadow-lg shadow-accent-blue/10">
                <FiCode className="text-accent-blue text-lg" />
              </div>
              <div>
                <span className="font-bold text-sm text-gray-100">CodeMind</span>
                <span className="font-bold text-sm gradient-text">AI</span>
              </div>
            </motion.div>
          ) : (
            <motion.div key="logo-collapsed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex justify-center">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 flex items-center justify-center shadow-lg shadow-accent-blue/10">
                <FiCode className="text-accent-blue text-lg" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'}`}
            >
              <item.icon className={`text-lg flex-shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
              <AnimatePresence mode="wait">
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="text-sm font-medium whitespace-nowrap overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-gradient-to-b from-accent-blue to-accent-purple"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-surface-700/50 p-2">
        {isAuthenticated ? (
          <div className={`flex items-center gap-3 px-3 py-2.5 ${sidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-xs font-bold text-white shadow-md flex-shrink-0">
              {username?.[0]?.toUpperCase() || 'U'}
            </div>
            {sidebarOpen && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-200 truncate">{username || 'User'}</p>
                <button onClick={logout} className="text-xs text-gray-500 hover:text-accent-red transition-colors flex items-center gap-1">
                  <FiLogOut className="text-[10px]" /> Sign out
                </button>
              </motion.div>
            )}
          </div>
        ) : (
          <button onClick={() => navigate('/auth')} className={`flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-gray-400 hover:text-gray-200 hover:bg-surface-800 transition-all ${sidebarOpen ? '' : 'justify-center'}`}>
            <FiLogIn className="text-lg flex-shrink-0" />
            {sidebarOpen && <span className="text-sm">Sign In</span>}
          </button>
        )}

        {/* Toggle */}
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center w-full mt-1 py-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-800 transition-all"
        >
          {sidebarOpen ? <FiChevronLeft className="text-sm" /> : <FiChevronRight className="text-sm" />}
        </button>
      </div>
    </motion.aside>

      {/* Mobile sidebar (drawer) */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed left-0 top-0 h-screen w-[260px] bg-surface-900/95 backdrop-blur-xl border-r border-surface-700/60 flex flex-col z-50 shadow-2xl shadow-black/30 lg:hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-accent-blue via-accent-purple to-transparent" />
            <div className="flex items-center h-14 px-4 border-b border-surface-700/50 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 flex items-center justify-center shadow-lg shadow-accent-blue/10">
                  <FiCode className="text-accent-blue text-lg" />
                </div>
                <div>
                  <span className="font-bold text-sm text-gray-100">CodeMind</span>
                  <span className="font-bold text-sm gradient-text">AI</span>
                </div>
              </div>
            </div>
            <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'}`}
                  >
                    <item.icon className={`text-lg flex-shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
                    <span className="text-sm font-medium whitespace-nowrap overflow-hidden">{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeNavMobile"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-gradient-to-b from-accent-blue to-accent-purple"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>
            <div className="border-t border-surface-700/50 p-2">
              {isAuthenticated ? (
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-xs font-bold text-white shadow-md flex-shrink-0">
                    {username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-200 truncate">{username || 'User'}</p>
                    <button onClick={logout} className="text-xs text-gray-500 hover:text-accent-red transition-colors flex items-center gap-1">
                      <FiLogOut className="text-[10px]" /> Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={() => navigate('/auth')} className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-gray-400 hover:text-gray-200 hover:bg-surface-800 transition-all">
                  <FiLogIn className="text-lg flex-shrink-0" />
                  <span className="text-sm">Sign In</span>
                </button>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
