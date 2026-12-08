import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { cancelOrder, getOrder, payOrder } from '../api/orderApi';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Loader, OrderStatusBadge, OrderSummary, PinInput } from '../components';
import { storeEmail, storeWhatsAppContacts } from '../data/storeContacts';
import { formatDate } from '../utils/formatDate';
import { formatMoney } from '../utils/formatMoney';

export default function OrderDetailPage() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const [order, setOrder] = useState(null);
  const [pin, setPin] = useState('');
  const [payResult, setPayResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  useEffect(() => {
    let active = true; setLoading(true); setError(''); setPayResult(null);
    getOrder(id).then((data) => { if (active) setOrder(data.order); })
      .catch((err) => { if (active) setError(err.message || 'Order not found'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const pay = async (event) => {
    event.preventDefault(); setActionLoading(true); setError('');
    try {
      const data = await payOrder(id, pin);
      setOrder(data.order); setPayResult(data); setPin('');
      await refreshUser();
    } catch (err) { setError(err.message); setPin(''); }
    finally { setActionLoading(false); }
  };
  const cancel = async () => {
    setActionLoading(true); setError('');
    try { const data = await cancelOrder(id); setOrder(data.order); setConfirmCancel(false); }
    catch (err) { setError(err.message); }
    finally { setActionLoading(false); }
  };
  if (loading) return <main className="page-shell"><Loader /></main>;
  if (!order) return <main className="page-shell"><Alert type="error" message={error || 'Order not found'} /><Link to="/orders" className="button button-secondary"><ArrowLeft size={16} /> My orders</Link></main>;
  const orderReference = (order.id || order._id).slice(-6).toUpperCase();
  const orderMessage = [
    `Paid PocketShop order #${orderReference}`,
    `Customer: ${user?.fullName || user?.username || 'Customer'}`,
    ...(user?.phone ? [`Phone: ${user.phone}`] : []),
    ...(user?.email ? [`Email: ${user.email}`] : []),
    '',
    'Items:',
    ...(order.items || []).map((item) => `- ${item.name} x ${item.quantity}: ${formatMoney(item.price * item.quantity)}`),
    '',
    `Total: ${formatMoney(order.total)}`,
    `Placed: ${formatDate(order.createdAt)}`,
  ].join('\n');
  return <main className="page-shell">
    <Link to="/orders" className="back-link"><ArrowLeft size={16} /> My orders</Link>
    <div className="order-title-row"><div><span className="eyebrow">ORDER DETAILS</span><h1>Order #{orderReference}</h1><p>Placed {formatDate(order.createdAt)}</p></div><OrderStatusBadge status={order.status} /></div>
    <Alert type="error" message={error} />
    <div className="order-detail-layout"><OrderSummary order={order} />
      {order.status === 'pending' ? <aside className="card payment-card"><span className="eyebrow">SECURE CHECKOUT</span><h2>Pay with wallet</h2><p>Available balance: <strong>{formatMoney(user?.balance || 0)}</strong></p>
        <form className="form-stack" onSubmit={pay}><PinInput value={pin} onChange={setPin} /><Button type="submit" loading={actionLoading}>Pay {formatMoney(order.total)}</Button></form>
        {error.startsWith('Insufficient balance') && <Link className="fund-link" to="/wallet/fund">Fund wallet →</Link>}
        {!confirmCancel ? <button className="cancel-order-button" onClick={() => setConfirmCancel(true)}>Cancel order</button>
          : <div className="cancel-confirm"><strong>Cancel this order?</strong><div><Button variant="danger" loading={actionLoading} onClick={cancel}>Yes, cancel</Button><Button variant="secondary" onClick={() => setConfirmCancel(false)}>No</Button></div></div>}
      </aside> : <aside className="card payment-card order-state-card">
        {order.status === 'paid' ? <><CheckCircle2 className="paid-icon" size={30} /><h2>Order paid</h2><p>Paid on {formatDate(order.paidAt)}</p>{payResult && <><div className="receipt-mini"><div><span>New balance</span><strong>{formatMoney(payResult.balance)}</strong></div></div><Link className="fund-link" to={`/transactions/${payResult.transaction.reference}`}>View receipt →</Link></>}
          <div className="order-contact">
            <strong>Send order details to the store</strong>
            <p>Choose WhatsApp or email to prepare your message.</p>
            <div className="order-contact-actions">
              {storeWhatsAppContacts.map((contact) => <a className="button button-secondary" key={contact.phone}
                href={`https://wa.me/${contact.phone}?text=${encodeURIComponent(orderMessage)}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={15} /> WhatsApp {contact.label}
              </a>)}
              <a className="button button-secondary" href={`mailto:${storeEmail.address}?subject=${encodeURIComponent(`PocketShop order #${orderReference}`)}&body=${encodeURIComponent(orderMessage)}`}>
                <Mail size={15} /> Email store
              </a>
            </div>
          </div>
        </>
          : <><h2>Order cancelled</h2><p>This order can no longer be paid.</p></>}
      </aside>}
    </div>
  </main>;
}
