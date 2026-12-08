import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Input } from '../components';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError('');
    try {
      const data = await loginUser(identifier.trim(), password);
      login(data.token, data.user);
      const from = location.state?.from;
      navigate(typeof from === 'string' ? from : from?.pathname || '/wallet', { replace: true });
    } catch (err) { setError(err.message); setPassword(''); }
    finally { setLoading(false); }
  };
  return <main className="auth-page"><section className="auth-card auth-card-compact">
    <div className="auth-icon">↗</div><span className="eyebrow">GOOD TO SEE YOU</span><h1>Welcome back</h1><p className="auth-intro">Pick up right where you left off.</p>
    <Alert type="error" message={error} />
    <form onSubmit={submit} className="form-stack">
      <Input label="Phone number or username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="Your phone or username" autoComplete="username" />
      <Input label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
      <Button type="submit" loading={loading} className="full-button">Log in</Button>
    </form>
    <p className="auth-switch">No account? <Link to="/register">Register</Link></p>
  </section></main>;
}
