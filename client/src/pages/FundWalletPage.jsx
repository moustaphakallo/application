import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { fundWallet } from '../api/walletApi';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Input } from '../components';
import { formatMoney } from '../utils/formatMoney';

export default function FundWalletPage() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { refreshUser } = useAuth();
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError(''); setSuccess('');
    try {
      const data = await fundWallet(Number(amount));
      setSuccess(`${formatMoney(data.transaction.amount)} added to your wallet. New balance: ${formatMoney(data.balance)}.`);
      setAmount('');
      await refreshUser();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  return <main className="page-shell form-page"><Link to="/wallet" className="back-link"><ArrowLeft size={16} /> Wallet</Link>
    <section className="card centered-form-card"><span className="eyebrow">TOP UP YOUR BALANCE</span><h1>Fund your wallet</h1><p>Give your PocketShop wallet a little boost.</p>
      <Alert type="info" message="This is test money. No real payment is made." />
      <Alert type="error" message={error} /><Alert type="success" message={success} />
      <form className="form-stack" onSubmit={submit}>
        <Input label="Amount (₦)" type="number" min="100" max="100000" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Enter an amount" />
        <div className="quick-amounts"><span>Quick add</span>{['1000', '5000', '10000'].map((value) => <button type="button" key={value} onClick={() => setAmount(value)}>{formatMoney(Number(value))}</button>)}</div>
        <Button type="submit" loading={loading} disabled={!amount}>Add {formatMoney(Number(amount) || 0)}</Button>
      </form>
      <div className="fine-print"><Info size={15} /> Test funds are for trying PocketShop features only.</div>
    </section>
  </main>;
}
