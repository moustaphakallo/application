import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight } from 'lucide-react';
import { getTransaction } from '../api/walletApi';
import { Alert, Loader } from '../components';
import { formatDate } from '../utils/formatDate';
import { formatMoney } from '../utils/formatMoney';

export default function ReceiptPage() {
  const { reference } = useParams();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    getTransaction(reference).then((data) => { if (active) setTransaction(data.transaction); })
      .catch((err) => { if (active) setError(err.message || 'Transaction not found'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [reference]);
  if (loading) return <main className="page-shell"><Loader /></main>;
  if (error || !transaction) return <main className="page-shell receipt-wrap"><Alert type="error" message={error || 'Transaction not found'} /><Link to="/transactions" className="button button-secondary"><ArrowLeft size={16} /> Back to transactions</Link></main>;
  const debit = transaction.direction === 'debit';
  const titles = { funding: 'Funding receipt', transfer: 'Transfer receipt', purchase: 'Purchase receipt' };
  const counterparty = transaction.counterparty || transaction.receiver;
  const description = transaction.type === 'funding' ? 'Added to your wallet'
    : transaction.type === 'purchase' ? 'Paid to PocketShop'
      : debit ? `Sent to ${counterparty?.fullName || counterparty?.username || 'recipient'}`
        : `Received from ${counterparty?.fullName || counterparty?.username || 'sender'}`;
  return <main className="page-shell receipt-wrap"><section className="card receipt-card">
    <span className="receipt-success"><Check size={17} /> Success</span><h1>{titles[transaction.type] || 'Transaction receipt'}</h1>
    <strong className={`receipt-amount ${debit ? 'negative' : 'positive'}`}>{debit ? '−' : '+'}{formatMoney(transaction.amount)}</strong><p className="receipt-counterparty">{description}</p>
    <div className="receipt-details"><div><span>Reference</span><strong>{transaction.reference}</strong></div><div><span>Type</span><strong className="capitalize">{transaction.type}</strong></div><div><span>Direction</span><strong className="capitalize">{transaction.direction || (transaction.type === 'funding' ? 'credit' : 'debit')}</strong></div>{transaction.note && <div><span>Note</span><strong>{transaction.note}</strong></div>}<div><span>Date</span><strong>{formatDate(transaction.createdAt)}</strong></div></div>
    {transaction.type === 'purchase' && transaction.order && <Link className="receipt-order-link" to={`/orders/${transaction.order}`}>View order <ChevronRight size={16} /></Link>}
    <Link to="/transactions" className="button button-secondary receipt-back"><ArrowLeft size={16} /> Back to transactions</Link>
  </section></main>;
}
