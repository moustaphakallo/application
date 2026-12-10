import { useState } from 'react';
import { Link, Navigate, NavLink, useLocation } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Check, ChevronLeft, ChevronRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatMoney } from '../utils/formatMoney';
import { formatDate } from '../utils/formatDate';

export function Button({ children, type = 'button', variant = 'primary', loading = false, disabled, className = '', ...props }) {
  return <button type={type} className={`button button-${variant} ${className}`} disabled={disabled || loading} {...props}>
    {loading ? <><span className="button-spinner" />Please wait...</> : children}
  </button>;
}

export function Input({ label, name, type = 'text', value, onChange, placeholder, error, hint, ...props }) {
  return <label className={`field ${error ? 'field-error' : ''}`}>
    {label && <span className="field-label">{label}</span>}
    <input name={name} type={type} value={value ?? ''} onChange={onChange} placeholder={placeholder} aria-invalid={Boolean(error)} {...props} />
    {error ? <span className="field-message">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
  </label>;
}

export function PinInput({ value, onChange, disabled }) {
  return <label className="field">
    <span className="field-label">4-digit PIN</span>
    <input className="pin-input" type="password" inputMode="numeric" autoComplete="one-time-code" maxLength={4}
      value={value} disabled={disabled} onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 4))}
      placeholder="••••" aria-label="4-digit PIN" />
  </label>;
}

export function Alert({ type = 'info', message, onClose }) {
  if (!message) return null;
  const Icon = type === 'success' ? Check : type === 'error' ? X : ShoppingBag;
  return <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
    <Icon size={18} /><span>{message}</span>{onClose && <button className="alert-close" onClick={onClose} aria-label="Dismiss"><X size={16} /></button>}
  </div>;
}

export function Loader({ text = 'Loading...' }) {
  return <div className="loader-wrap"><span className="loader-spinner" /><span>{text}</span></div>;
}

export function EmptyState({ title, message, actionLabel, actionTo = '/', children }) {
  return <div className="empty-state">
    <div className="empty-icon"><ShoppingBag size={24} /></div>
    <h3>{title}</h3>{message && <p>{message}</p>}
    {children}
    {actionLabel && <Link className="button button-primary" to={actionTo}>{actionLabel}</Link>}
  </div>;
}

export function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  return <header className="site-header">
    <div className="header-inner">
      <Link to="/" className="brand"><span className="brand-mark"><ShoppingBag size={20} /></span><span>Pocket<span>Shop</span></span></Link>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink to="/" end>Shop</NavLink>
        {user && <NavLink to="/wallet">Wallet</NavLink>}
        {user && <NavLink to="/orders">Orders</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
      </nav>
      <div className="header-actions">
        <Link to="/cart" className="cart-link" aria-label={`Cart, ${totalItems} items`}><ShoppingBag size={19} /><span>Cart</span><b>{totalItems}</b></Link>
        {user ? <>
          <span className="nav-balance">{formatMoney(user.balance)}</span>
          <button className="nav-auth nav-logout" onClick={() => logout()}>Log out</button>
        </> : <>
          <Link className="nav-auth nav-login" to="/login">Log in</Link>
          <Link className="button button-primary nav-register" to="/register">Get started</Link>
        </>}
      </div>
    </div>
  </header>;
}

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

export function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return user ? <Navigate to="/wallet" replace /> : children;
}

export function AdminTabs() {
  const tabs = [['Dashboard', '/admin'], ['Products', '/admin/products'], ['Orders', '/admin/orders'], ['Users', '/admin/users'], ['Transactions', '/admin/transactions']];
  return <nav className="admin-tabs" aria-label="Admin sections">{tabs.map(([label, to]) =>
    <NavLink key={to} to={to} end={to === '/admin'}>{label}</NavLink>)}</nav>;
}

export function ProductCard({ product, onAddToCart }) {
  const id = product.id || product._id;
  const image = product.imageUrl || '';
  return <article className="product-card">
    <Link to={`/products/${id}`} className="product-image-wrap">
      {image ? <img src={image} alt={product.name} loading="lazy" /> : <div className="product-placeholder"><ShoppingBag size={32} /></div>}
      {product.stock > 0 && product.stock <= 3 && <span className="stock-tag">Only {product.stock} left</span>}
    </Link>
    <div className="product-card-body">
      <Link to={`/products/${id}`} className="product-name">{product.name}</Link>
      <div className="product-card-bottom"><strong>{formatMoney(product.price)}</strong></div>
      <Button className="product-add-button" disabled={product.stock === 0} onClick={() => onAddToCart(product)} aria-label={product.stock === 0 ? 'Out of stock' : `Add ${product.name} to cart`}>
        {product.stock === 0 ? 'Out of stock' : <><Plus size={16} /> Add to cart</>}
      </Button>
    </div>
  </article>;
}

export function QuantitySelector({ value, min = 1, max = 10, onChange }) {
  return <div className="quantity-selector">
    <button type="button" aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}><Minus size={14} /></button>
    <span>{value}</span>
    <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}><Plus size={14} /></button>
  </div>;
}

export function CartItem({ item, onQuantityChange, onRemove }) {
  return <div className="cart-item">
    <div className="cart-item-image">{item.imageUrl ? <img src={item.imageUrl} alt="" /> : <ShoppingBag size={22} />}</div>
    <div className="cart-item-info"><Link to={`/products/${item.productId}`}>{item.name}</Link><span>{formatMoney(item.price)} each</span></div>
    <QuantitySelector value={item.quantity} max={Math.min(10, item.stock || 10)} onChange={onQuantityChange} />
    <strong className="cart-line-total">{formatMoney(item.price * item.quantity)}</strong>
    <button className="icon-button remove-button" onClick={onRemove} aria-label={`Remove ${item.name}`}><Trash2 size={17} /></button>
  </div>;
}

export function BalanceCard({ balance, user }) {
  return <div className="balance-card">
    <div className="balance-card-top"><span>Available balance</span><span className="balance-chip">Pocket wallet</span></div>
    <strong>{formatMoney(balance)}</strong>
    {user && <p>@{user.username} <span>·</span> {user.phone}</p>}
  </div>;
}

export function TransactionItem({ transaction, onClick }) {
  const debit = transaction.direction === 'debit';
  const counterparty = transaction.counterparty;
  const title = transaction.type === 'funding' || !counterparty
    ? 'Wallet funding'
    : `${debit ? 'To' : 'From'} ${counterparty.fullName || counterparty.username || 'PocketShop'}`;
  const content = <><span className={`transaction-icon ${debit ? 'debit' : 'credit'}`}>{debit ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}</span>
    <span className="transaction-info"><strong>{title}</strong><small>{formatDate(transaction.createdAt)} · {transaction.type}</small></span>
    <strong className={`transaction-amount ${debit ? 'negative' : 'positive'}`}>{debit ? '−' : '+'}{formatMoney(transaction.amount)}</strong></>;
  return onClick ? <button className="transaction-item transaction-clickable" onClick={onClick}>{content}</button>
    : <div className="transaction-item">{content}</div>;
}

export function TransactionList({ transactions = [], onItemClick }) {
  if (!transactions.length) return <EmptyState title="No transactions yet" message="Your wallet activity will show up here." actionLabel="Fund wallet" actionTo="/wallet/fund" />;
  return <div className="transaction-list">{transactions.map((transaction) =>
    <TransactionItem key={transaction.reference} transaction={transaction}
      onClick={onItemClick ? () => onItemClick(transaction) : undefined} />)}</div>;
}

export function OrderStatusBadge({ status }) {
  const labels = { pending: 'Not paid', paid: 'Paid', cancelled: 'Cancelled' };
  return <span className={`status-badge status-${status}`}>{labels[status] || status}</span>;
}

export function OrderSummary({ order }) {
  return <section className="card order-summary">
    <h2>Order summary</h2>
    <div className="summary-items">{(order.items || []).map((item, index) =>
      <div className="summary-item" key={`${item.product}-${index}`}>
        <span>{item.name}<small>Qty {item.quantity} × {formatMoney(item.price)}</small></span>
        <strong>{formatMoney(item.price * item.quantity)}</strong>
      </div>)}</div>
    <div className="summary-total"><span>Total</span><strong>{formatMoney(order.total)}</strong></div>
  </section>;
}

export function StatCard({ label, value, icon }) {
  return <div className="stat-card"><span className="stat-icon">{icon || <ShoppingBag size={19} />}</span><span className="stat-label">{label}</span><strong>{value}</strong></div>;
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return <div className="pagination"><button className="button button-secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} /> Previous</button>
    <span>Page <strong>{page}</strong> of {totalPages}</span>
    <button className="button button-secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next <ChevronRight size={16} /></button></div>;
}

export function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-heading"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X /></button></div>
      {children}
    </section>
  </div>;
}

export function ProductForm({ initialValues = {}, onSubmit, submitting, error }) {
  const [values, setValues] = useState({
    name: initialValues.name || '', description: initialValues.description || '',
    price: initialValues.price ?? '', imageUrl: initialValues.imageUrl || '', stock: initialValues.stock ?? '',
  });
  const [validation, setValidation] = useState('');
  const submit = (event) => {
    event.preventDefault();
    if (!values.name.trim()) return setValidation('Product name is required');
    if (!Number.isInteger(Number(values.price)) || Number(values.price) <= 0) return setValidation('Enter a valid whole-number price');
    if (!Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) return setValidation('Enter a valid stock quantity');
    setValidation('');
    onSubmit({ ...values, price: Number(values.price), stock: Number(values.stock) });
  };
  const change = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  return <form className="form-stack" onSubmit={submit}>
    <Alert type="error" message={validation || error} />
    <Input label="Product name" name="name" value={values.name} onChange={change} required />
    <label className="field"><span className="field-label">Description</span><textarea name="description" rows="3" value={values.description} onChange={change} /></label>
    <div className="form-grid"><Input label="Price (₦)" name="price" type="number" min="1" value={values.price} onChange={change} required />
      <Input label="Stock" name="stock" type="number" min="0" value={values.stock} onChange={change} required /></div>
    <Input label="Image URL" name="imageUrl" type="url" value={values.imageUrl} onChange={change} placeholder="https://..." hint="Use a publicly accessible image URL. Local files and private links will not display on Vercel." />
    {values.imageUrl && <img className="form-image-preview" src={values.imageUrl} alt="Product preview" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
    <Button type="submit" loading={submitting}>{initialValues.id || initialValues._id ? 'Save changes' : 'Create product'}</Button>
  </form>;
}
