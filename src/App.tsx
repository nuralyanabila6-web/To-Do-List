import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useFirebase } from './context/FirebaseContext';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import { BellRing } from 'lucide-react';

export default function App() {
  const { user, loading } = useFirebase();

  // Show a premium dark skeleton or loading state while authing
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-gray-200">
        <div className="text-center space-y-4">
          <div className="relative flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-blue-500 animate-spin" />
            <BellRing className="w-6 h-6 text-blue-500 absolute animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 uppercase">
              To Do Reminder
            </h3>
            <p className="text-xs text-gray-400 animate-pulse font-medium">
              Menghubungkan ke layanan pencadangan awan...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Main Route: Protected to Login, but redirects cleanly */}
        <Route
          path="/"
          element={
            user ? (
              <Dashboard isOfflineMode={false} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Offline Demo Route */}
        <Route
          path="/offline"
          element={<Dashboard isOfflineMode={true} />}
        />

        {/* Login Page Route */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Login />
            )
          }
        />

        {/* Register Page Route */}
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Register />
            )
          }
        />

        {/* Fallback routing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
