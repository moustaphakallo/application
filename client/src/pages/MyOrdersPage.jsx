import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../api/orderApi';
import { Alert, EmptyState, Loader, OrderStatusBadge } from '../components';
import { formatDate } from '../utils/formatDate';
import { formatMoney } from '../utils/formatMoney';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getMyOrders().then((data) => { if (active) setOrders(data.orders || []); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <main className="page-shell"><div className="page-heading"><span className="eyebrow">YOUR POCKETSHOP</span><h1>My orders</h1><p>All your purchases, right where you need them.</p></div>
    <Alert type="error" message={error} />
    <section className="card table-card">{loading ? <Loader /> : error ? null : orders.length ? <div className="table-scroll"><table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th /></tr></thead>
      <tbody>{orders.map((order) => <tr key={order.id || order._id}><td><strong>#{(order.id || order._id).slice(-6).toUpperCase()}</strong></td><td>{formatDate(order.createdAt)}</td><td>{(order.items || []).reduce((total, item) => total + item.quantity, 0)}</td><td><strong>{formatMoney(order.total)}</strong></td><td><OrderStatusBadge status={order.status} /></td><td><Link className="table-link" to={`/orders/${order.id || order._id}`}>{order.status === 'pending' ? 'Pay now' : 'View'} <span>→</span></Link></td></tr>)}</tbody></table></div>
      : <EmptyState title="No orders yet" message="Your next favorite thing is waiting." actionLabel="Go shopping" actionTo="/" />}</section>
  </main>;
}
