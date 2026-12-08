import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/productApi';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';
import { Alert, EmptyState, Loader, ProductCard } from '../components';
import { formatMoney } from '../utils/formatMoney';
import { productPreview } from '../data/productPreview';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    let active = true;
    Promise.all([getProducts(), apiRequest('/health')])
      .then(([productData]) => { if (active) { setProducts(productData.products || []); setConnected(true); } })
      .catch(() => {
        if (active) {
          setProducts(productPreview);
          setPreviewMode(true);
          setConnected(false);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return <main className="page-shell">
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow">YOUR EVERYDAY MARKETPLACE</span>
        <h1>Good things,<br /><em>right in your pocket.</em></h1>
        <p>Discover thoughtful finds and checkout with your PocketShop wallet.</p>
        <Link className="button button-primary hero-cta" to="#shop">Explore the shop <span>↓</span></Link>
        <div className="hero-footnote"><span className="hero-check">✓</span> A simpler way to shop and send</div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <div className="hero-bag"><div className="bag-handle" /><ShoppingBagIcon /></div>
        <div className="floating-card card-wallet"><span>YOUR WALLET</span><strong>₦25,000</strong><small>Ready when you are</small></div>
        <div className="floating-card card-spark">✦ <span>Good finds<br />inside</span></div>
      </div>
    </section>
    <section id="shop" className="shop-section">
      <div className="section-heading"><div><span className="eyebrow">MADE FOR YOUR DAY</span><h2>Shop the collection</h2><p>Little upgrades that make a big difference.</p></div>
        <div className="shop-heading-meta">{products.length} items{previewMode ? ' · preview' : ''} <span className={`api-dot ${connected ? 'online' : ''}`} title={connected ? 'API connected' : 'API unavailable'} /></div>
      </div>
      {previewMode && <Alert type="info" message="Preview catalog only — these sample products cannot be purchased until the API is connected." />}
      {loading ? <Loader text="Finding something good..." /> : products.length
        ? <div className="product-grid">{products.map((product, index) => previewMode
          ? <PreviewProductCard key={product.name} product={product} />
          : <ProductCard key={product.id || product._id || index} product={product} onAddToCart={addItem} />)}</div>
        : <EmptyState title="No products yet" message="Check back soon — something lovely is on its way." />}
    </section>
    <section className="shop-promo"><div><span className="eyebrow">PAY YOUR WAY</span><h2>One wallet. So many possibilities.</h2><p>Top up, check out, or send money to someone you know — all in one place.</p></div><Link to="/wallet" className="text-link">Explore your wallet <span>→</span></Link></section>
  </main>;
}

function PreviewProductCard({ product }) {
  return <article className="product-card">
    <div className="product-image-wrap">
      <img src={product.imageUrl} alt={product.name} loading="lazy" />
    </div>
    <div className="product-card-body">
      <span className="product-name">{product.name}</span>
      <div className="product-card-bottom"><strong>{formatMoney(product.price)}</strong></div>
    </div>
  </article>;
}

function ShoppingBagIcon() {
  return <svg viewBox="0 0 120 120" fill="none" aria-hidden="true"><path d="M22 43h76l-7 61H29l-7-61Z" fill="#176B4D"/><path d="M40 43V31a20 20 0 0 1 40 0v12" stroke="#176B4D" strokeWidth="9" strokeLinecap="round"/><path d="m47 70 10 10 20-23" stroke="#DDE9D7" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
