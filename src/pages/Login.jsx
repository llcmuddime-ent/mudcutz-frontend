import { useState } from 'react';
import { loginUser } from '../utils/api';

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await loginUser(email, password);

      if (res.success && res.token) {
        localStorage.setItem('token', res.token);
        onLoginSuccess(res.user);
      } else {
        setError(res.message || 'Invalid email or password');
      }
    } catch (err) {
      setError('Network error. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark">
      <div className="card shadow-lg" style={{ maxWidth: '420px', width: '100%' }}>
        <div className="card-body p-5">
          <div className="text-center mb-5">
            <img 
              src="/favicon.svg" 
              alt="MudCutz Logo" 
              style={{ width: '80px', height: '80px', marginBottom: '1rem' }}
            />
            <h2 className="fw-bold text-warning">MudCutz</h2>
            <p className="text-muted">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control form-control-lg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control form-control-lg"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <div className="alert alert-danger py-2 small">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              className="btn btn-warning btn-lg w-100 mt-3"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Logging in...
                </>
              ) : 'Login'}
            </button>
          </form>

          <div className="text-center mt-4">
            <small className="text-muted">
              Don't have an account? Contact Admin
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;