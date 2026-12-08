import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTransactions } from '../api/walletApi';
import { Alert, Loader, Pagination, TransactionList } from '../components';

export default function TransactionsPage() {
  const [page, setPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    getTransactions(page, 20).then((data) => {
      if (active) { setTransactions(data.transactions || []); setTotalPages(data.totalPages || 1); }
    }).catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page]);
  return <main className="page-shell"><div className="page-heading"><span className="eyebrow">YOUR WALLET, IN MOTION</span><h1>Transactions</h1><p>A clear view of where your money goes.</p></div>
    <Alert type="error" message={error} />
    <section className="card table-card">{loading ? <Loader /> : error ? null : <>
      <TransactionList transactions={transactions} onItemClick={(transaction) => navigate(`/transactions/${transaction.reference}`)} />
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </>}</section>
  </main>;
}
