import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight, UserRound } from 'lucide-react';
import { lookupUser } from '../api/userApi';
import { transfer } from '../api/walletApi';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Input, PinInput } from '../components';
import { formatMoney } from '../utils/formatMoney';

export default function SendMoneyPage() {
  const [step, setStep] = useState(1);
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [recipient, setRecipient] = useState(null);
  const [pin, setPin] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (step === 3) refreshUser().catch(() => {});
  }, [step, refreshUser]);

  const continueToReview = async (event) => {
    event.preventDefault(); setError('');
    const value = Number(amount);
    if (!to.trim()) return setError('Enter a phone number or username');
    if (!Number.isInteger(value) || value < 100 || value > 500000) return setError('Amount must be a whole number between 100 and 500,000');
    if (value > Number(user?.balance || 0)) return setError('Insufficient balance');
    setLoading(true);
    try {
      const data = await lookupUser(to.trim());
      setRecipient(data.user); setStep(2);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const send = async (event) => {
    event.preventDefault(); setError('');
    if (!/^\d{4}$/.test(pin)) return setError('Enter your 4-digit PIN');
    setLoading(true);
    try {
      const data = await transfer({ recipient: recipient.username, amount: Number(amount), pin, ...(note.trim() ? { note: note.trim() } : {}) });
      setResult(data); setStep(3);
    } catch (err) { setError(err.message); setPin(''); }
    finally { setLoading(false); }
  };

  const reset = () => { setStep(1); setTo(''); setAmount(''); setNote(''); setRecipient(null); setPin(''); setResult(null); setError(''); };
  return <main className="page-shell form-page">
    <Link to="/wallet" className="back-link"><ArrowLeft size={16} /> Wallet</Link>
    <div className="form-title"><span className="eyebrow">FAST, FRIENDLY TRANSFERS</span><h1>Send money</h1><p>Move money to someone you know.</p></div>
    <div className="step-indicator"><span className={step >= 1 ? 'active' : ''}>1 <small>Details</small></span><i /><span className={step >= 2 ? 'active' : ''}>2 <small>Review</small></span><i /><span className={step >= 3 ? 'active' : ''}>3 <small>Done</small></span></div>
    {step === 1 && <section className="card centered-form-card">
      <Alert type="error" message={error} />
      <form className="form-stack" onSubmit={continueToReview}>
        <Input label="Phone number or username" value={to} onChange={(event) => setTo(event.target.value)} placeholder="Who are you sending to?" />
        <Input label="Amount (₦)" type="number" min="100" max="500000" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0" hint={`Available: ${formatMoney(user?.balance || 0)}`} />
        <Input label="Note (optional)" value={note} onChange={(event) => setNote(event.target.value)} placeholder="What’s it for?" maxLength={100} />
        <Button type="submit" loading={loading}>Continue <ChevronRight size={17} /></Button>
      </form>
    </section>}
    {step === 2 && <section className="card centered-form-card send-review">
      <Alert type="error" message={error} />
      <div className="recipient-profile"><span className="recipient-avatar">{recipient?.fullName?.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() || <UserRound />}</span><strong>{recipient?.fullName}</strong><span>@{recipient?.username}</span></div>
      <p className="send-confirmation">You are sending <strong>{formatMoney(Number(amount))}</strong> to <strong>{recipient?.fullName}</strong>.</p>
      {note && <p className="send-note">“{note}”</p>}
      <form className="form-stack" onSubmit={send}><PinInput value={pin} onChange={setPin} />
        <div className="review-actions"><Button variant="secondary" onClick={() => { setStep(1); setError(''); }}>Back</Button><Button type="submit" loading={loading}>Send {formatMoney(Number(amount))}</Button></div>
      </form>
    </section>}
    {step === 3 && result && <section className="card centered-form-card transfer-success">
      <span className="success-check"><Check size={32} /></span><span className="eyebrow">TRANSFER COMPLETE</span><h2>{formatMoney(result.transaction.amount)} sent</h2>
      <p>to {result.transaction.receiver?.fullName || recipient.fullName} (@{result.transaction.receiver?.username || recipient.username})</p>
      <div className="receipt-mini"><div><span>Reference</span><strong>{result.transaction.reference}</strong></div><div><span>New balance</span><strong>{formatMoney(result.balance)}</strong></div></div>
      <div className="send-done-actions"><Button onClick={() => navigate(`/transactions/${result.transaction.reference}`)}>View receipt</Button><Button variant="secondary" onClick={reset}>Send again</Button><Link to="/wallet" className="text-link">Back to wallet <ChevronRight size={16} /></Link></div>
    </section>}
  </main>;
}
