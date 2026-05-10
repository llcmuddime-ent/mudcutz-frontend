// cutzAPP/frontend/src/App.jsx
import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import BarberDashboard from './pages/BarberDashboard';
import { getCurrentUser } from './utils/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Theme Management
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-bs-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Auto-login check
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      getCurrentUser(token)
        .then((res) => {
          if (res.success && res.user) {
            setUser(res.user);
          } else {
            localStorage.removeItem('token');
          }
        })
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  // Toggle theme function (you can pass this down if needed)
  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '100px' }}>Loading...</div>;

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Role-based redirect after login
  const getDefaultRoute = () => {
    if (user.role === 'admin') return '/admin';
    if (user.role === 'employee') return '/barber';
    return '/login'; // fallback
  };

  return (
    <Router>
      <Routes>
        {/* Login Route */}
        <Route 
          path="/login" 
          element={!user ? <Login onLoginSuccess={handleLoginSuccess} /> : <Navigate to={getDefaultRoute()} />} 
        />

        {/* Admin Routes */}
        <Route 
          path="/admin/*" 
          element={
            user.role === 'admin' ? (
              <AdminDashboard user={user} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme}/>
            ) : (
              <Navigate to={getDefaultRoute()} />
            )
          } 
        />

        {/* Barber / Employee Routes */}
        <Route 
          path="/barber/*" 
          element={
            user.role === 'employee' ? (
              <BarberDashboard user={user} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme}/>
            ) : (
              <Navigate to={getDefaultRoute()} />
            )
          } 
        />

        {/* Root - Smart Redirect */}
        <Route 
          path="/" 
          element={<Navigate to={getDefaultRoute()} replace />} 
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;