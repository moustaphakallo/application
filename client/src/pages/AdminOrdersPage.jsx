import { useEffect, useState } from 'react';
import { getAllOrders } from '../api/adminApi';
import { AdminTabs, Alert, EmptyState, Loader, OrderStatusBadge } from '../components';
import { formatDate } from '../utils/formatDate';
import { formatMoney } from '../utils/formatMoney';

const filters = [['All', ''], ['Pending', 'pending'], ['Paid', 'paid'], ['Cancelled', 'cancelled']];

export default function AdminOrdersPage() {
  const [status, setStatus] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    getAllOrders(status).then((data) => { if (active) setOrders(data.orders || []); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [status]);
  return <main className="page-shell admin-page"><AdminTabs /><div className="page-heading"><span className="eyebrow">FULFILL THE GOOD STUFF</span><h1>Orders</h1><p>Know what’s been ordered and what’s ready to go.</p></div>
    <div className="filter-pills">{filters.map(([label, value]) => <button key={label} className={status === value ? 'selected' : ''} onClick={() => setStatus(value)}>{label}</button>)}</div>
    <Alert type="error" message={error} />
    <section className="card table-card">{loading ? <Loader /> : error ? null : orders.length ? <div className="table-scroll"><table><thead><tr><th>Order</th><th>Customer</th><th>Products</th><th>Total</th><th>Status</th><th>Paid at</th></tr></thead><tbody>
      {orders.map((order) => <tr key={order.id || order._id}><td><strong>#{(order.id || order._id).slice(-6).toUpperCase()}</strong></td><td><strong>{order.customer?.fullName || 'Customer'}</strong><small className="table-subtext">{order.customer?.phone || ''}</small></td><td>{(order.items || []).map((item) => `${item.name} × ${item.quantity}`).join(', ')}</td><td>{formatMoney(order.total)}</td><td><OrderStatusBadge status={order.status} /></td><td>{formatDate(order.paidAt)}</td></tr>)}
    </tbody></table></div> : <EmptyState title="No orders here" message="Orders matching this filter will appear here." />}</section>
  </main>;
}
