import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Notes from './pages/Notes';
import Interview from './pages/Interview';
import Settings from './pages/Settings';
import useStore from './store';

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

function App() {
  const { isAuthenticated } = useStore();

  return (
    <Router>
      <Toaster
        position="top-center"
        gutter={12}
        containerClassName="mt-2"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#161b22',
            color: '#e6edf3',
            border: '1px solid #30363d',
            borderRadius: '10px',
            fontSize: '13px',
            padding: '12px 16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            backdropFilter: 'blur(12px)',
          },
          success: {
            iconTheme: { primary: '#3fb950', secondary: '#161b22' },
            style: { borderColor: 'rgba(63,185,80,0.3)' },
          },
          error: {
            iconTheme: { primary: '#f85149', secondary: '#161b22' },
            style: { borderColor: 'rgba(248,81,73,0.3)' },
          },
        }}
      />
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/auth" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Auth />} />
          <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
          <Route path="/history" element={<ProtectedLayout><History /></ProtectedLayout>} />
          <Route path="/notes" element={<ProtectedLayout><Notes /></ProtectedLayout>} />
          <Route path="/interview" element={<ProtectedLayout><Interview /></ProtectedLayout>} />
          <Route path="/settings" element={<ProtectedLayout><Settings /></ProtectedLayout>} />
          <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/auth"} replace />} />
        </Routes>
      </AnimatePresence>
    </Router>
  );
}

export default App;
