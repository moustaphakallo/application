import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { getAllUsers } from '../api/adminApi';
import { AdminTabs, Alert, Loader } from '../components';
import { formatDate } from '../utils/formatDate';
import { formatMoney } from '../utils/formatMoney';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getAllUsers().then((data) => { if (active) setUsers(data.users || []); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const filtered = useMemo(() => users.filter((user) =>
    [user.fullName, user.username, user.phone].join(' ').toLowerCase().includes(search.toLowerCase())), [users, search]);
  return <main className="page-shell admin-page"><AdminTabs />
    <div className="page-heading page-heading-row"><div><span className="eyebrow">YOUR COMMUNITY</span><h1>Users</h1><p>The people making PocketShop theirs.</p></div>
      <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users" /></label></div>
    <Alert type="error" message={error} />
    <section className="card table-card">{loading ? <Loader /> : error ? null : filtered.length ? <div className="table-scroll"><table><thead><tr><th>Name</th><th>Username</th><th>Phone</th><th>Role</th><th>Balance</th><th>Joined</th></tr></thead><tbody>
      {filtered.map((user) => <tr key={user.id || user._id}><td><strong>{user.fullName}</strong></td><td>@{user.username}</td><td>{user.phone}</td><td><span className={`role-badge ${user.role === 'admin' ? 'role-admin' : ''}`}>{user.role}</span></td><td>{formatMoney(user.balance)}</td><td>{formatDate(user.createdAt)}</td></tr>)}
    </tbody></table></div> : <div className="empty-admin"><h3>No users match your search</h3><p>Try another name, username, or phone number.</p></div>}</section>
  </main>;
}
