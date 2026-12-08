import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CircleDollarSign, Package, ShoppingCart, Users, WalletCards } from 'lucide-react';
import { getStats } from '../api/adminApi';
import { AdminTabs, Alert, Loader, StatCard } from '../components';
import { formatMoney } from '../utils/formatMoney';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getStats().then((data) => { if (active) setStats(data); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const links = [['Products', 'Manage your shop catalog', '/admin/products', <Package size={20} />],
    ['Orders', 'Review and track orders', '/admin/orders', <ShoppingCart size={20} />],
    ['Users', 'See your growing community', '/admin/users', <Users size={20} />],
    ['Transactions', 'Follow the money', '/admin/transactions', <CircleDollarSign size={20} />]];
  return <main className="page-shell admin-page"><AdminTabs /><div className="page-heading"><span className="eyebrow">YOUR SHOP AT A GLANCE</span><h1>Dashboard</h1><p>A little overview of how things are going.</p></div>
    <Alert type="error" message={error} />
    {loading ? <Loader /> : stats && <><div className="stats-grid">
      <StatCard label="Users" value={stats.users} icon={<Users size={19} />} />
      <StatCard label="Pending orders" value={stats.orders?.pending ?? 0} icon={<ShoppingCart size={19} />} />
      <StatCard label="Paid orders" value={stats.orders?.paid ?? 0} icon={<Package size={19} />} />
      <StatCard label="Revenue" value={formatMoney(stats.revenue)} icon={<CircleDollarSign size={19} />} />
      <StatCard label="Transactions" value={stats.transactions} icon={<WalletCards size={19} />} />
    </div><div className="admin-shortcuts">{links.map(([title, detail, to, icon]) => <Link to={to} className="admin-shortcut" key={to}><span className="shortcut-icon">{icon}</span><span><strong>{title}</strong><small>{detail}</small></span><ArrowRight size={17} /></Link>)}</div></>}
  </main>;
}
