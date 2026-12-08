import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Plus, Send, WalletCards } from "lucide-react";
import { getWallet, getTransactions } from "../api/walletApi";
import { useAuth } from "../context/AuthContext";
import { Alert, BalanceCard, Loader, TransactionList } from "../components";

export default function WalletPage() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(user?.balance || 0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    Promise.all([getWallet(), getTransactions(1, 5)])
      .then(([wallet, history]) => {
        if (active) {
          setBalance(wallet.balance);
          setTransactions(history.transactions || []);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <main className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">YOUR MONEY, YOUR WAY</span>
        <h1>Wallet</h1>
        <p>Everything you need, all in one pocket.</p>
      </div>
      <Alert type="error" message={error} />
      <div className="wallet-layout">
        <div>
          <BalanceCard balance={balance} user={user} />
          <div className="wallet-actions">
            <Link to="/wallet/fund">
              <span className="action-icon">
                <Plus />
              </span>
              <span>
                <strong>Fund wallet</strong>
                <small>Add test money to your wallet</small>
              </span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/wallet/send">
              <span className="action-icon">
                <Send />
              </span>
              <span>
                <strong>Send money</strong>
                <small>Pay a friend in a few taps</small>
              </span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        <section className="card activity-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">YOUR ACTIVITY</span>
              <h2>Recent activity</h2>
            </div>
            <Link to="/transactions" className="text-link">
              See all <ArrowRight size={15} />
            </Link>
          </div>
          {loading ? (
            <Loader />
          ) : error ? null : (
            <TransactionList
              transactions={transactions}
              onItemClick={(item) =>
                navigate(`/transactions/${item.reference}`)
              }
            />
          )}
        </section>
      </div>
      <div className="wallet-tip">
        <WalletCards size={20} />
        <span>
          <strong>A wallet that works for you.</strong> Use your balance for
          shopping or send money to a friend.
        </span>
      </div>
    </main>
  );
}
