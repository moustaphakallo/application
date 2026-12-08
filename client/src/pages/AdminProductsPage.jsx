import { useCallback, useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus } from 'lucide-react';
import { createProduct, getAllProducts, hideProduct, updateProduct } from '../api/productApi';
import { AdminTabs, Alert, Button, Loader, Modal, ProductForm } from '../components';
import { formatMoney } from '../utils/formatMoney';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [modal, setModal] = useState(null);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);
  const loadProducts = useCallback(async () => {
    setLoading(true); setPageError('');
    try { const data = await getAllProducts(); setProducts(data.products || []); }
    catch (err) { setPageError(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadProducts(); }, [loadProducts]);
  const save = async (values) => {
    setSaving(true); setModalError('');
    try {
      if (modal.mode === 'add') await createProduct(values);
      else await updateProduct(modal.product.id || modal.product._id, values);
      setModal(null); await loadProducts();
    } catch (err) { setModalError(err.message); }
    finally { setSaving(false); }
  };
  const toggleProduct = async (product) => {
    setPageError('');
    try {
      if (product.isActive) await hideProduct(product.id || product._id);
      else await updateProduct(product.id || product._id, { isActive: true });
      await loadProducts();
    } catch (err) { setPageError(err.message); }
  };
  return <main className="page-shell admin-page"><AdminTabs />
    <div className="page-heading page-heading-row"><div><span className="eyebrow">KEEP YOUR CATALOG FRESH</span><h1>Products</h1><p>Manage the things your customers love.</p></div>
      <Button onClick={() => { setModalError(''); setModal({ mode: 'add' }); }}><Plus size={17} /> Add product</Button></div>
    <Alert type="error" message={pageError} />
    <section className="card table-card">{loading ? <Loader /> : pageError ? null : products.length ? <div className="table-scroll"><table><thead><tr><th>Image</th><th>Name</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {products.map((product) => <tr key={product.id || product._id}><td><div className="table-product-image">{product.imageUrl && <img src={product.imageUrl} alt="" />}</div></td><td><strong>{product.name}</strong><small className="table-subtext">{product.description}</small></td><td>{formatMoney(product.price)}</td><td>{product.stock}</td><td><span className={`status-badge ${product.isActive ? 'status-paid' : 'status-cancelled'}`}>{product.isActive ? 'Active' : 'Hidden'}</span></td><td><div className="table-actions"><button className="table-action" onClick={() => { setModalError(''); setModal({ mode: 'edit', product }); }}><Edit3 size={15} /> Edit</button><button className={`table-action ${product.isActive ? 'danger-text' : ''}`} onClick={() => toggleProduct(product)}>{product.isActive ? <><EyeOff size={15} /> Hide</> : <><Eye size={15} /> Show</>}</button></div></td></tr>)}
    </tbody></table></div> : <div className="empty-admin"><h3>No products yet</h3><p>Add your first product to get started.</p></div>}</section>
    <Modal open={Boolean(modal)} title={modal?.mode === 'edit' ? 'Edit product' : 'Add a product'} onClose={() => !saving && setModal(null)}>
      {modal && <ProductForm key={`${modal.mode}-${modal.product?.id || modal.product?._id || 'new'}`} initialValues={modal.product || {}} onSubmit={save} submitting={saving} error={modalError} />}
    </Modal>
  </main>;
}
