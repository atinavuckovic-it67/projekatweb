import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { IconAlert, IconCheckCircle, IconPackage } from '../../components/common/Icons';
import './AdminInventory.css';

function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [edits, setEdits] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await API.get('/products?limit=200');
        const list = data.products || data;
        setProducts(list);
        // Inicijalizujemo stanje editovanja
        const initial = {};
        list.forEach(p => {
          initial[p._id] = {};
          p.sizes.forEach(s => { initial[p._id][s.size] = s.stock; });
        });
        setEdits(initial);
      } catch (e) {
        setError('Greška pri učitavanju.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleStockChange = (productId, size, value) => {
    setEdits(prev => ({
      ...prev,
      [productId]: { ...prev[productId], [size]: value }
    }));
  };

  const saveProduct = async (product) => {
    setSaving(product._id);
    setError(''); setSuccess('');
    try {
      const sizes = product.sizes.map(s => ({
        size: s.size,
        stock: parseInt(edits[product._id]?.[s.size] ?? s.stock) || 0
      }));
      await API.put(`/products/${product._id}`, { sizes });
      setSuccess(`Zalihe za "${product.name}" ažurirane!`);
      setTimeout(() => setSuccess(''), 2500);
    } catch (e) {
      setError(e.response?.data?.message || 'Greška pri čuvanju.');
    } finally {
      setSaving(null);
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="admin-loading"><div className="spinner"></div></div>
  );

  return (
    <div className="admin-inventory fade-in">
      <div className="admin-container">
        <div className="admin-page-header">
          <div>
            <h1>Upravljanje zalihama</h1>
            <p className="admin-subtitle">Pregled i izmena zaliha po veličini za svaki proizvod</p>
          </div>
        </div>

        {error && <div className="admin-alert error">{error}</div>}
        {success && <div className="admin-alert success">{success}</div>}

        <div className="inv-search">
          <input
            type="text"
            placeholder="Pretraži po nazivu ili kategoriji..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="inventory-list">
          {filtered.length === 0 && <p className="empty-state">Nema proizvoda koji odgovaraju pretrazi.</p>}
          {filtered.map(product => {
            const totalStock = product.sizes.reduce((a, s) => a + s.stock, 0);
            const isLow = totalStock < 5;
            return (
              <div className="inv-card" key={product._id}>
                <div className="inv-card-header">
                  <div className="inv-product-info">
                    <div className="inv-thumb img-placeholder" style={{ width: 50, height: 62 }}>
                      <IconPackage size={22} style={{ color: '#aaa' }} />
                    </div>
                    <div>
                      <h3>{product.name}</h3>
                      <p className="inv-meta">{product.category} · {product.gender}</p>
                    </div>
                  </div>
                  <div className="inv-total-stock">
                    <span className={`stock-badge ${isLow ? 'low' : 'ok'}`}>
                      {isLow
                        ? <><IconAlert size={13} /> Malo zaliha</>
                        : <><IconCheckCircle size={13} /> Na stanju</>
                      }
                    </span>
                    <span className="stock-total">{totalStock} kom. ukupno</span>
                  </div>
                </div>

                <div className="inv-sizes-grid">
                  {product.sizes.map(s => {
                    const current = edits[product._id]?.[s.size] ?? s.stock;
                    const isChanged = parseInt(current) !== s.stock;
                    return (
                      <div className={`inv-size-block ${s.stock === 0 ? 'zero' : ''}`} key={s.size}>
                        <label className="inv-size-label">{s.size}</label>
                        <input
                          type="number"
                          className={`inv-stock-input ${isChanged ? 'changed' : ''}`}
                          value={current}
                          onChange={e => handleStockChange(product._id, s.size, e.target.value)}
                          min="0"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="inv-card-footer">
                  <button
                    className="btn btn-primary inv-save-btn"
                    onClick={() => saveProduct(product)}
                    disabled={saving === product._id}
                  >
                    {saving === product._id ? 'Čuvanje...' : 'Sačuvaj zalihe'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AdminInventory;
