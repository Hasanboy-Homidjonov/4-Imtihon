import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import logoIcon from '../assets/figma/logo-icon.svg';
import arrowLeftDark from '../assets/figma/arrow-left-dark.svg';
import loginIllustration from '../assets/figma/login-illustration.png';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const redirectPath = location.state?.from?.pathname || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginInput.trim() || !password) {
      setError('Please enter both your login/email and password.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await login({ login: loginInput.trim(), password });
      showToast('Welcome back! Successfully logged in.', 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setLoginInput('admin');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="login-split-page">
      <div className="login-left-pane">
        <div className="login-form-shell">
          <Link to="/" className="brand-link">
            <span className="brand-icon-wrap">
              <img src={logoIcon} alt="Blogify logo" />
            </span>
            <span className="brand-text">Blogify</span>
          </Link>

          <Link to="/" className="login-back-link">
            <img src={arrowLeftDark} alt="" />
            <span>Back to Home</span>
          </Link>

          <div className="login-card">
            <div className="login-card-header">
              <h1 className="login-title">Welcome Back</h1>
              <p className="login-subtitle">
                Enter your credentials to access your account
              </p>
            </div>

            {error && (
              <div className="form-error-banner" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form" noValidate>
              <div className="form-field">
                <label htmlFor="login-input" className="form-label">
                  Email
                </label>
                <input
                  id="login-input"
                  type="text"
                  autoComplete="username"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="name@example.com"
                  className="form-input form-input-lg"
                  disabled={submitting}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="password-input" className="form-label">
                  Password
                </label>
                <input
                  id="password-input"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input form-input-lg"
                  disabled={submitting}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-login-submit"
                disabled={submitting}
              >
                {submitting ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="login-demo-helper">
              <button
                type="button"
                className="demo-fill-btn"
                onClick={fillDemoCredentials}
              >
                Use Admin Demo (admin / admin123)
              </button>
            </div>

            <p className="login-footer-note">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                className="login-signup-link"
                onClick={fillDemoCredentials}
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>

      <div className="login-right-pane">
        <div className="login-art-box">
          <div className="login-illustration-wrap">
            <img
              src={loginIllustration}
              alt="Secure authentication illustration"
              className="login-illustration-img"
            />
          </div>
          <div className="login-art-caption">
            <h2 className="login-art-title">Start Your Journey</h2>
            <p className="login-art-subtitle">
              Join thousands of creators sharing their stories on Blogify
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
