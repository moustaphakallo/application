import { useEffect, useState } from 'react';
import { getAllTransactions } from '../api/adminApi';
import { AdminTabs, Alert, EmptyState, Loader } from '../components';
import { formatDate } from '../utils/formatDate';
import { formatMoney } from '../utils/formatMoney';

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getAllTransactions().then((data) => { if (active) setTransactions(data.transactions || []); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <main className="page-shell admin-page"><AdminTabs /><div className="page-heading"><span className="eyebrow">MONEY IN MOTION</span><h1>Transactions</h1><p>A transparent timeline of every wallet movement.</p></div>
    <Alert type="error" message={error} />
    <section className="card table-card">{loading ? <Loader /> : error ? null : transactions.length ? <div className="table-scroll"><table><thead><tr><th>Reference</th><th>Type</th><th>From</th><th>To</th><th>Amount</th><th>Date</th></tr></thead><tbody>
      {transactions.map((transaction) => <tr key={transaction.reference}><td><strong className="reference-text">{transaction.reference}</strong></td><td><span className={`type-badge type-${transaction.type}`}>{transaction.type}</span></td><td>{transaction.sender?.username ? `@${transaction.sender.username}` : '—'}</td><td>{transaction.receiver?.username ? `@${transaction.receiver.username}` : '—'}</td><td><strong>{formatMoney(transaction.amount)}</strong></td><td>{formatDate(transaction.createdAt)}</td></tr>)}
    </tbody></table></div> : <EmptyState title="No transactions yet" message="New wallet activity will show up here." />}</section>
  </main>;
}
