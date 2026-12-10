import { formatMoney } from '../utils/formatMoney';
import { ProductCard } from './index';

export default function ProductList({ products, previewMode, onAddToCart }) {
  return <div className="product-grid">
    {products.map((product, index) => previewMode
      ? <PreviewProductCard key={product.name} product={product} />
      : <ProductCard key={product.id || product._id || index} product={product} onAddToCart={onAddToCart} />)}
  </div>;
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
