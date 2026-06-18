import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { IconCart, IconImage } from '../components/common/Icons';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useContext(AuthContext);
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
        // Pre-select first available size
        const availableSize = data.sizes.find(s => s.stock > 0);
        if (availableSize) {
          setSelectedSize(availableSize.size);
        }
      } catch (err) {
        setError('Došlo je do greške pri učitavanju detalja proizvoda.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/prijava', { state: { from: location } });
      return;
    }

    if (!selectedSize) {
      setError('Molimo izaberite veličinu.');
      return;
    }

    setAddingToCart(true);
    setError('');
    setSuccessMsg('');

    try {
      const result = await addToCart(product._id, selectedSize, quantity);
      if (result.success) {
        setSuccessMsg('Proizvod je uspešno dodat u korpu!');
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setError(result.message || 'Greška pri dodavanju u korpu.');
      }
    } catch (err) {
      setError('Greška pri dodavanju u korpu.');
    } finally {
      setAddingToCart(false);
    }
  };

  const getSelectedSizeStock = () => {
    if (!product || !selectedSize) return 0;
    const sizeInfo = product.sizes.find(s => s.size === selectedSize);
    return sizeInfo ? sizeInfo.stock : 0;
  };

  // Prikaz zvezdica
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{ color: i <= rating ? 'var(--color-gold)' : 'var(--color-border)', fontSize: '1.2rem' }}>
          ★
        </span>
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <h3>Učitavanje detalja o proizvodu...</h3>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ backgroundColor: 'rgba(230, 57, 70, 0.1)', color: 'var(--color-danger)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
          {error}
        </div>
        <Link to="/proizvodi" className="btn btn-primary" style={{ marginTop: '20px' }}>Nazad na proizvode</Link>
      </div>
    );
  }

  if (!product) return null;

  const maxStock = getSelectedSizeStock();

  return (
    <div className="container fade-in" style={{ padding: '40px 20px' }}>
      {/* Nazad link */}
      <Link to="/proizvodi" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginBottom: '30px', color: 'var(--color-text-muted)', fontWeight: '500' }}>
        ← Nazad na sve proizvode
      </Link>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '50px',
        alignItems: 'start'
      }}>
        {/* Slike proizvoda sa sivim placeholderom */}
        <div>
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0].startsWith('http') ? product.images[0] : `http://localhost:5000${product.images[0]}`}
              alt={product.name}
              style={{
                width: '100%',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-md)',
                objectFit: 'cover',
                maxHeight: '550px'
              }}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div className="img-placeholder" style={{
            height: '450px',
            display: (product.images && product.images.length > 0) ? 'none' : 'flex',
            borderRadius: 'var(--radius-lg)'
          }}>
            <span style={{ marginBottom: '10px' }}><IconImage size={40} style={{ color: '#bbb' }} /></span>
            <span style={{ fontSize: '1.2rem' }}>Slika projekta - {product.name}</span>
          </div>
        </div>

        {/* Informacije i kupovina */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          <div>
            <span style={{
              fontSize: '0.9rem',
              color: 'var(--color-accent)',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              display: 'block',
              marginBottom: '5px'
            }}>
              {product.brand}
            </span>
            <h1 style={{ fontFamily: 'var(--font-headings)', fontSize: '2.5rem', lineHeight: '1.2', color: 'var(--color-primary)', marginBottom: '15px' }}>
              {product.name}
            </h1>
            
            {/* Ocene i status zaliha */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div style={{ display: 'flex' }}>
                  {renderStars(Math.round(product.averageRating))}
                </div>
                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginLeft: '5px' }}>
                  {product.averageRating.toFixed(1)} ({product.numReviews} recenzija)
                </span>
              </div>

              <span style={{
                fontSize: '0.85rem',
                padding: '4px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: maxStock > 0 ? 'rgba(46, 196, 182, 0.1)' : 'rgba(230, 57, 70, 0.1)',
                color: maxStock > 0 ? 'var(--color-success)' : 'var(--color-danger)',
                fontWeight: '600'
              }}>
                {maxStock > 0 ? 'Na stanju' : 'Rasprodato'}
              </span>
            </div>
          </div>

          {/* Cena */}
          <div style={{
            fontSize: '2rem',
            fontWeight: '800',
            color: 'var(--color-accent)',
            fontFamily: 'var(--font-headings)'
          }}>
            {product.price.toLocaleString('sr-RS', { minimumFractionDigits: 2 })} RSD
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--color-border)' }} />

          {/* Opis */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-headings)', marginBottom: '10px' }}>Opis proizvoda</h4>
            <p style={{ color: 'var(--color-text-dark)', fontSize: '1rem', lineHeight: '1.7' }}>
              {product.description}
            </p>
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--color-border)' }} />

          {/* Izbor velicina */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-headings)', marginBottom: '12px' }}>Izaberite Veličinu</h4>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {product.sizes.map((s) => {
                const isAvailable = s.stock > 0;
                const isSelected = selectedSize === s.size;
                
                return (
                  <button
                    key={s.size}
                    disabled={!isAvailable}
                    onClick={() => {
                      setSelectedSize(s.size);
                      setQuantity(1);
                      setError('');
                    }}
                    style={{
                      padding: '10px 18px',
                      minWidth: '50px',
                      borderRadius: 'var(--radius-md)',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      border: '2px solid',
                      borderColor: isSelected
                        ? 'var(--color-accent)'
                        : isAvailable ? 'var(--color-border)' : 'transparent',
                      backgroundColor: isSelected
                        ? 'var(--color-accent)'
                        : isAvailable ? 'var(--color-bg-card)' : 'var(--color-border)',
                      color: isSelected
                        ? '#fff'
                        : isAvailable ? 'var(--color-text-dark)' : 'var(--color-text-muted)',
                      cursor: isAvailable ? 'pointer' : 'not-allowed',
                      opacity: isAvailable ? 1 : 0.4,
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    {s.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kolicina i korpa */}
          {maxStock > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: '600' }}>Količina:</label>
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                  <button
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(prev => prev - 1)}
                    style={{ padding: '8px 15px', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)', fontWeight: 'bold' }}
                  >
                    -
                  </button>
                  <span style={{ padding: '8px 20px', minWidth: '40px', textAlign: 'center', fontWeight: '600' }}>
                    {quantity}
                  </span>
                  <button
                    disabled={quantity >= maxStock}
                    onClick={() => setQuantity(prev => prev + 1)}
                    style={{ padding: '8px 15px', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)', fontWeight: 'bold' }}
                  >
                    +
                  </button>
                </div>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  (Dostupno: {maxStock})
                </span>
              </div>

              {/* Poruka o uspehu/gresci */}
              {successMsg && (
                <div style={{ backgroundColor: 'rgba(46, 196, 182, 0.1)', color: 'var(--color-success)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', fontWeight: '500' }}>
                  {successMsg}
                </div>
              )}
              {error && (
                <div style={{ backgroundColor: 'rgba(230, 57, 70, 0.1)', color: 'var(--color-danger)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>
                  {error}
                </div>
              )}

              {/* Dodavanje u korpu dugme */}
              <button
                disabled={addingToCart}
                onClick={handleAddToCart}
                className="btn btn-primary"
                style={{
                  padding: '14px',
                  fontSize: '1.1rem',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  marginTop: '10px'
                }}
              >
                {addingToCart ? 'Dodavanje...' : !user ? 'Prijavite se za kupovinu' : <><IconCart size={18} /> Dodaj u korpu</>}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recenzije Stub */}
      <section style={{ marginTop: '60px' }}>
        <hr style={{ border: 0, borderTop: '1px solid var(--color-border)', marginBottom: '40px' }} />
        <h2 style={{ fontFamily: 'var(--font-headings)', marginBottom: '20px' }}>Recenzije Kupaca</h2>
        <div style={{ padding: '40px', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-lg)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          Još uvek nema recenzija za ovaj proizvod. Budite prvi koji će ostaviti recenziju nakon kupovine!
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;
