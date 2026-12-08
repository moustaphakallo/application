import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { createOrder } from '../api/orderApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Alert, Button, CartItem, EmptyState } from '../components';
import { formatMoney } from '../utils/formatMoney';

export default function CartPage() {
  const { items, totalItems, totalAmount, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const checkout = async () => {
    if (!user) { navigate('/login', { state: { from: '/cart' } }); return; }
    setLoading(true); setError('');
    try {
      const data = await createOrder(items.map(({ productId, quantity }) => ({ productId, quantity })));
      clearCart();
      navigate(`/orders/${data.order.id || data.order._id}`);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  if (!items.length) return <main className="page-shell"><div className="page-heading"><span className="eyebrow">YOUR BAG</span><h1>Your cart</h1></div><EmptyState title="Your cart is empty" message="A few good finds are just around the corner." actionLabel="Go shopping" actionTo="/" /></main>;
  return <main className="page-shell">
    <div className="page-heading"><span className="eyebrow">YOUR BAG</span><h1>Your cart <small>({totalItems} {totalItems === 1 ? 'item' : 'items'})</small></h1><Link to="/" className="back-link"><ArrowLeft size={16} /> Continue shopping</Link></div>
    <div className="cart-layout"><section className="card cart-lines">
      {items.map((item) => <CartItem key={item.productId} item={item}
        onQuantityChange={(quantity) => updateQuantity(item.productId, quantity)}
        onRemove={() => removeItem(item.productId)} />)}
    </section>
    <aside className="card order-card"><h2>Order summary</h2><div className="order-card-line"><span>Subtotal · {totalItems} items</span><strong>{formatMoney(totalAmount)}</strong></div><div className="order-card-line muted"><span>Delivery</span><span>Calculated at checkout</span></div><div className="summary-total"><span>Total</span><strong>{formatMoney(totalAmount)}</strong></div>
      <Alert type="error" message={error} /><Button className="checkout-button" loading={loading} onClick={checkout}>Checkout <span>{formatMoney(totalAmount)}</span></Button>
      <p className="secure-note"><LockKeyhole size={14} /> Secure checkout with your PocketShop wallet</p>
    </aside></div>
  </main>;
}
