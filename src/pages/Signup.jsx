import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { signup } from '../api/auth';
import '../styles/Auth.css';

function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword || !role) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    try {
      await signup({ email: trimmedEmail, password: trimmedPassword, role });
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err?.message || 'Signup failed.');
    }
  };

  return (
    <div className="authPage">
      <form
        className="add-task-form authForm"
        onSubmit={handleSubmit}
      >
        <h2 className="authTitle">Create account</h2>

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
            autoComplete="new-password"
          />
        </label>

        <label>
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="manager">manager</option>
            <option value="employee">employee</option>
          </select>
        </label>

        <div className="form-actions">
          <button type="submit">Sign up</button>
        </div>

        <p className="authFooter">
          Already have an account?{' '}
          <a href="/login">Sign in</a>
        </p>
      </form>
    </div>
  );
}

export default Signup;

