import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { IconCart, IconPackage, IconX, IconPlus, IconMinus } from '../components/common/Icons';
import './CartPage.css';

function CartPage() {
  const { cart, loading, error, updateItem, removeItem, clearCart, cartTotal } = useCart();
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  if (!userInfo) {
    return (
      <div className="cart-empty-wrapper fade-in">
        <div className="cart-empty">
          <IconCart size={48} style={{ color: 'var(--color-text-muted)' }} />
          <h2>Niste prijavljeni</h2>
          <p>Prijavite se da biste koristili korpu i kupovali.</p>
          <Link to="/prijava" className="btn btn-primary">Prijavite se</Link>
        </div>
      </div>
    );
  }

  if (loading && !cart) {
    return (
      <div className="cart-loading">
        <div className="spinner"></div>
        <p>Učitavanje korpe...</p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="cart-empty-wrapper fade-in">
        <div className="cart-empty">
          <IconCart size={48} style={{ color: 'var(--color-text-muted)' }} />
          <h2>Vaša korpa je prazna</h2>
          <p>Dodajte proizvode iz naše ponude i napravite porudžbinu.</p>
          <Link to="/proizvodi" className="btn btn-primary">Pogledajte proizvode</Link>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (item, newQty) => {
    if (newQty < 1) return;
    updateItem(item.product._id, item.size, parseInt(newQty));
  };

  return (
    <div className="cart-page fade-in">
      <div className="container">
        <div className="cart-header">
          <h1>Vaša korpa</h1>
          <button className="btn-clear" onClick={clearCart} disabled={loading}>
            Isprazni korpu
          </button>
        </div>

        {error && <div className="cart-error">{error}</div>}

        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <div className="cart-item" key={`${item.product._id}-${item.size}`}>
                <div className="item-image img-placeholder">
                  <IconPackage size={28} style={{ color: '#aaa' }} />
                  <small>Slika proizvoda</small>
                </div>
                <div className="item-info">
                  <Link to={`/proizvod/${item.product._id}`} className="item-name">
                    {item.product.name}
                  </Link>
                  <p className="item-meta">Veličina: <strong>{item.size}</strong></p>
                  <p className="item-price">{item.product.price?.toFixed(2)} RSD / kom.</p>
                </div>
                <div className="item-qty">
                  <button
                    className="qty-btn"
                    onClick={() => handleQuantityChange(item, item.quantity - 1)}
                    disabled={loading || item.quantity <= 1}
                  >
                    <IconMinus size={14} />
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => handleQuantityChange(item, item.quantity + 1)}
                    disabled={loading}
                  >
                    <IconPlus size={14} />
                  </button>
                </div>
                <div className="item-subtotal">
                  {((item.product.price || 0) * item.quantity).toFixed(2)} RSD
                </div>
                <button
                  className="item-remove"
                  onClick={() => removeItem(item.product._id, item.size)}
                  disabled={loading}
                  title="Ukloni stavku"
                >
                  <IconX size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Pregled narudžbine</h2>
            <div className="summary-row">
              <span>Broj artikala</span>
              <span>{cart.items.reduce((a, i) => a + i.quantity, 0)}</span>
            </div>
            <div className="summary-row total">
              <span>Ukupno</span>
              <span>{cartTotal.toFixed(2)} RSD</span>
            </div>
            <button className="btn btn-primary checkout-btn" onClick={() => navigate('/placanje')}>
              Nastavi na plaćanje
            </button>
            <Link to="/proizvodi" className="continue-shopping">
              Nastavi kupovinu
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
