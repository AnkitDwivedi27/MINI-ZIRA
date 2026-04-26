import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { login } from '../api/auth';
import { useAuth } from '../auth/AuthContext';
import '../styles/Auth.css';

function Login() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError('Please enter your email and password.');
      return;
    }

    setError('');
    try {
      const { role } = await login({ email: trimmedEmail, password: trimmedPassword });
      await refresh(); // ensures AuthContext updates before route guard evaluates
      navigate(role === 'manager' ? '/manager-dashboard' : '/employee-dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Login failed.');
    }
  };

  return (
    <div className="authPage">
      <form
        className="add-task-form authForm"
        onSubmit={handleSubmit}
      >
        <h2 className="authTitle">Sign in</h2>

        {error ? (
          <p className="authError" role="alert">
            {error}
          </p>
        ) : null}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
          />
        </label>

        <div className="form-actions">
          <button type="submit">Log in</button>
        </div>
      </form>
    </div>
  );
}

export default Login;
