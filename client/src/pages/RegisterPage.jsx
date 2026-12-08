import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input, Button, PinInput, Alert } from '../components';
import { register as registerUser } from '../api/authApi';
import { useAuth } from '../context/AuthContext';

const initialForm = { fullName: '', username: '', phone: '', password: '', confirmPassword: '', pin: '', confirmPin: '' };

export default function RegisterPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();
  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: name === 'username' ? value.toLowerCase() : value }));
  };
  const submit = async (event) => {
    event.preventDefault(); setError(''); setFieldErrors({});
    const errors = {};
    for (const [field, label] of [['fullName', 'Full name'], ['username', 'Username'], ['phone', 'Phone number'], ['password', 'Password'], ['confirmPassword', 'Confirm password'], ['pin', 'PIN'], ['confirmPin', 'Confirm PIN']]) {
      if (!form[field].trim()) errors[field] = `${label} is required`;
    }
    const username = form.username.trim().toLowerCase();
    if (!errors.username && !/^[a-z0-9_]{3,20}$/.test(username)) {
      errors.username = 'Username must be 3 to 20 lowercase letters, numbers, or underscores';
    }
    if (!errors.password && form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match';
    if (!errors.pin && !/^\d{4}$/.test(form.pin)) errors.pin = 'PIN must be 4 digits';
    if (!errors.confirmPin && form.pin !== form.confirmPin) errors.confirmPin = 'PINs do not match';
    if (Object.keys(errors).length) { setFieldErrors(errors); return; }
    setLoading(true);
    try {
      const data = await registerUser({
        fullName: form.fullName.trim(), username,
        phone: form.phone.trim(), password: form.password, pin: form.pin,
      });
      login(data.token, data.user); navigate('/wallet');
    } catch (err) {
      if (/username/i.test(err.message)) setFieldErrors({ username: err.message });
      else if (/phone/i.test(err.message)) setFieldErrors({ phone: err.message });
      else setError(err.message);
    } finally { setLoading(false); }
  };
  return <main className="auth-page"><section className="auth-card">
    <div className="auth-icon">✦</div><span className="eyebrow">WELCOME TO POCKETSHOP</span><h1>Create your account</h1><p className="auth-intro">A little shop, a smarter wallet, all yours.</p>
    <Alert type="error" message={error} />
    <form onSubmit={submit} className="form-stack">
      <Input label="Full name" name="fullName" value={form.fullName} onChange={update} error={fieldErrors.fullName} placeholder="Amina Bello" />
      <Input label="Username" name="username" value={form.username} onChange={update} error={fieldErrors.username} hint="3–20 lowercase letters, numbers, or underscores" placeholder="amina" autoComplete="username" autoCapitalize="none" maxLength={20} spellCheck={false} />
      <Input label="Phone number" name="phone" type="tel" value={form.phone} onChange={update} error={fieldErrors.phone} placeholder="08031234567" />
      <Input label="Password" name="password" type="password" value={form.password} onChange={update} error={fieldErrors.password} autoComplete="new-password" />
      <Input label="Confirm password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={update} error={fieldErrors.confirmPassword} autoComplete="new-password" />
      <div className="form-grid"><div><PinInput value={form.pin} onChange={(pin) => setForm((current) => ({ ...current, pin }))} />{fieldErrors.pin && <span className="field-message">{fieldErrors.pin}</span>}</div>
        <div><PinInput value={form.confirmPin} onChange={(confirmPin) => setForm((current) => ({ ...current, confirmPin }))} />{fieldErrors.confirmPin && <span className="field-message">{fieldErrors.confirmPin}</span>}</div></div>
      <Button type="submit" className="full-button" loading={loading}>Create account</Button>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
  </section></main>;
}
