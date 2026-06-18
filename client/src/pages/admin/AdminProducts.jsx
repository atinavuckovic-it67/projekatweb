import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { IconX, IconImage } from '../../components/common/Icons';
import './AdminProducts.css';

const CATEGORIES = ['Majice', 'Pantalone', 'Haljine', 'Jakne', 'Obuća', 'Tašne', 'Aksesori'];
const GENDERS = ['Muško', 'Žensko', 'Unisex'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '36', '37', '38', '39', '40', '41', '42', '43', '44', 'One Size'];

const emptyForm = {
  name: '', description: '', price: '', category: 'Majice',
  gender: 'Unisex', sizes: [], isFeatured: false, images: [],
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [sizeStocks, setSizeStocks] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    setError('');

    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
      const { data } = await API.post('/upload', formData, config);
      setForm(prev => ({
        ...prev,
        images: [...(prev.images || []), data.image]
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri otpremanju slike.');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (indexToRemove) => {
    setForm(prev => ({
      ...prev,
      images: (prev.images || []).filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/products?limit=200');
      setProducts(data.products || data);
    } catch (e) {
      setError('Greška pri učitavanju proizvoda.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setSizeStocks({});
    setEditingId(null);
    setShowForm(true);
    setError(''); setSuccess('');
  };

  const openEdit = (product) => {
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      gender: product.gender,
      sizes: product.sizes.map(s => s.size),
      isFeatured: product.isFeatured || false,
      images: product.images || [],
    });
    const stocks = {};
    product.sizes.forEach(s => { stocks[s.size] = s.stock; });
    setSizeStocks(stocks);
    setEditingId(product._id);
    setShowForm(true);
    setError(''); setSuccess('');
  };

  const toggleSize = (size) => {
    setForm(prev => {
      const has = prev.sizes.includes(size);
      return { ...prev, sizes: has ? prev.sizes.filter(s => s !== size) : [...prev.sizes, size] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        sizes: form.sizes.map(s => ({ size: s, stock: parseInt(sizeStocks[s] || 0) })),
      };
      if (editingId) {
        await API.put(`/products/${editingId}`, payload);
        setSuccess('Proizvod uspješno ažuriran!');
      } else {
        await API.post('/products', payload);
        setSuccess('Proizvod uspješno kreiran!');
      }
      fetchProducts();
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri čuvanju.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Da li ste sigurni da želite obrisati ovaj proizvod?')) return;
    try {
      await API.delete(`/products/${id}`);
      setSuccess('Proizvod obrisan.');
      fetchProducts();
    } catch (err) {
      setError('Greška pri brisanju.');
    }
  };

  return (
    <div className="admin-products fade-in">
      <div className="admin-container">
        <div className="admin-page-header">
          <div>
            <h1>Upravljanje proizvodima</h1>
            <p className="admin-subtitle">Dodaj, uredi ili obriši proizvode</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>+ Novi proizvod</button>
        </div>

        {error && <div className="admin-alert error">{error}</div>}
        {success && <div className="admin-alert success">{success}</div>}

        {showForm && (
          <div className="product-form-overlay">
            <div className="product-form-modal">
              <div className="modal-header">
                <h2>{editingId ? 'Uredi proizvod' : 'Novi proizvod'}</h2>
                <button className="modal-close" onClick={() => setShowForm(false)}><IconX size={16} /></button>
              </div>
              <form onSubmit={handleSubmit} className="product-form">
                <div className="form-2col">
                  <div className="form-group">
                    <label>Naziv</label>
                    <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Cijena (RSD)</label>
                    <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required min="0" step="0.01" />
                  </div>
                </div>
                 <div className="form-group">
                  <label>Opis</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} required />
                </div>
                <div className="form-group">
                  <label>Slike proizvoda</label>
                  <div className="images-manager">
                    <div className="images-list">
                      {form.images && form.images.map((imgUrl, idx) => (
                        <div key={idx} className="image-preview-item">
                          <img
                            src={imgUrl.startsWith('http') || imgUrl.startsWith('/uploads') ? imgUrl : `http://localhost:5000${imgUrl}`}
                            alt="Pregled"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/80x100?text=Slika';
                            }}
                          />
                          <button type="button" className="image-delete-btn" onClick={() => removeImage(idx)}>
                            <IconX size={12} />
                          </button>
                        </div>
                      ))}
                      <label className="image-upload-box">
                        <input type="file" onChange={handleImageUpload} style={{ display: 'none' }} accept="image/*" disabled={uploading} />
                        {uploading ? (
                          <div className="spinner mini"></div>
                        ) : (
                          <>
                            <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>+</span>
                            <span style={{ fontSize: '0.75rem' }}>Dodaj sliku</span>
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                </div>
                <div className="form-2col">
                  <div className="form-group">
                    <label>Kategorija</label>
                    <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Pol</label>
                    <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
                      {GENDERS.map(g => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Veličine i zalihe</label>
                  <div className="sizes-grid">
                    {SIZES.map(size => (
                      <div key={size} className={`size-block ${form.sizes.includes(size) ? 'active' : ''}`}>
                        <button type="button" className="size-toggle" onClick={() => toggleSize(size)}>{size}</button>
                        {form.sizes.includes(size) && (
                          <input
                            type="number"
                            className="stock-input"
                            value={sizeStocks[size] || ''}
                            onChange={e => setSizeStocks({...sizeStocks, [size]: e.target.value})}
                            placeholder="kom."
                            min="0"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.isFeatured} onChange={e => setForm({...form, isFeatured: e.target.checked})} />
                  Istaknut proizvod (prikaži na početnoj)
                </label>
                <div className="form-actions">
                  <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Odustani</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Čuvanje...' : editingId ? 'Sačuvaj izmene' : 'Kreiraj proizvod'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="admin-loading"><div className="spinner"></div></div>
        ) : (
          <div className="products-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Naziv</th>
                  <th>Kategorija</th>
                  <th>Pol</th>
                  <th>Cijena</th>
                  <th>Veličine</th>
                  <th>Akcije</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product._id}>
                    <td>
                      <div className="product-name-cell">
                        {product.images && product.images.length > 0 ? (
                          <img
                            src={product.images[0].startsWith('http') || product.images[0].startsWith('/uploads') ? product.images[0] : `http://localhost:5000${product.images[0]}`}
                            alt={product.name}
                            className="product-thumb"
                            style={{ width: 40, height: 50, objectFit: 'cover', borderRadius: '4px' }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div className="product-thumb img-placeholder" style={{
                          width: 40,
                          height: 50,
                          fontSize: '0.6rem',
                          display: (product.images && product.images.length > 0) ? 'none' : 'flex'
                        }}>
                          <IconImage size={16} style={{ color: '#bbb' }} />
                        </div>
                        <div>
                          <strong>{product.name}</strong>
                          {product.isFeatured && <span className="featured-badge">Istaknuto</span>}
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{product.gender}</td>
                    <td><strong>{product.price?.toFixed(0)} RSD</strong></td>
                    <td>
                      <div className="sizes-preview">
                        {product.sizes?.map(s => (
                          <span key={s.size} className={`size-chip ${s.stock === 0 ? 'out' : ''}`}>
                            {s.size}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="action-btn edit" onClick={() => openEdit(product)}>Uredi</button>
                        <button className="action-btn delete" onClick={() => handleDelete(product._id)}>Obriši</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && <p className="empty-table">Nema proizvoda.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminProducts;
