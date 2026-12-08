import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Truck } from 'lucide-react';
import { getProduct } from '../api/productApi';
import { useCart } from '../context/CartContext';
import { Alert, Button, Loader, QuantitySelector } from '../components';
import { formatMoney } from '../utils/formatMoney';

export default function ProductPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    getProduct(id).then((data) => { if (active) setProduct(data.product); })
      .catch((err) => { if (active) setError(err.message || 'Product not found'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  if (loading) return <main className="page-shell"><Loader /></main>;
  if (error || !product) return <main className="page-shell"><div className="not-found-product"><Alert type="error" message={error || 'Product not found'} /><Link className="button button-secondary" to="/">Back to shop</Link></div></main>;
  const add = () => { addItem(product, quantity); setAdded(true); window.setTimeout(() => setAdded(false), 2800); };
  return <main className="page-shell">
    <div className="breadcrumb"><Link to="/">Shop</Link><ChevronRight size={15} /><span>{product.name}</span></div>
    <div className="product-detail">
      <div className="product-detail-image">{product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <div className="product-placeholder"><span>◈</span></div>}</div>
      <div className="product-detail-copy">
        <span className="eyebrow">POCKETSHOP FIND</span><h1>{product.name}</h1>
        <strong className="detail-price">{formatMoney(product.price)}</strong>
        <div className={`stock-note ${product.stock === 0 ? 'out' : ''}`}>{product.stock === 0 ? 'Out of stock' : `${product.stock} left in stock`}</div>
        <p className="detail-description">{product.description}</p>
        {product.stock > 0 && <div className="detail-controls"><span>Quantity</span><QuantitySelector value={quantity} max={Math.min(10, product.stock)} onChange={setQuantity} /></div>}
        <Alert type="success" message={added ? 'Added to cart' : ''} />
        <Button className="detail-add" disabled={product.stock === 0} onClick={add}>{product.stock === 0 ? 'Out of stock' : 'Add to cart'}</Button>
        <div className="product-promises"><div><Truck size={18} /><span>Reliable delivery<br /><small>Carefully packed for you</small></span></div><div><ShieldCheck size={18} /><span>Secure checkout<br /><small>Pay with your wallet</small></span></div></div>
      </div>
    </div>
  </main>;
}
