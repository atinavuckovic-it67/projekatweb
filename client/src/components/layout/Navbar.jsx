import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const { cartCount } = useCart();

  const handleLogout = () => {
    logout();
    navigate('/prijava');
  };

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '15px 0',
      borderBottom: '1px solid var(--color-border)',
      background: 'var(--color-bg-card)',
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{
          fontFamily: 'var(--font-headings)',
          fontWeight: 800,
          fontSize: '1.5rem',
          color: 'var(--color-accent)',
          letterSpacing: '1px'
        }}>
          VELVET &amp; THREAD
        </Link>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center', fontFamily: 'var(--font-headings)', fontWeight: 500 }}>
          <Link to="/" style={{ color: 'var(--color-text-dark)' }}>Početna</Link>
          <Link to="/proizvodi" style={{ color: 'var(--color-text-dark)' }}>Proizvodi</Link>

          <Link to="/korpa" style={{ color: 'var(--color-text-dark)', position: 'relative', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Korpa
            {cartCount > 0 && (
              <span style={{
                backgroundColor: 'var(--color-accent)',
                color: '#fff',
                fontSize: '0.72rem',
                padding: '1px 6px',
                borderRadius: '999px',
                fontWeight: 700,
              }}>{cartCount}</span>
            )}
          </Link>

          {user ? (
            <>
              <Link to="/moje-porudzbine" style={{ color: 'var(--color-text-dark)' }}>Porudžbine</Link>
              {(user.role === 'admin' || user.isAdmin) && (
                <Link to="/admin" style={{ color: 'var(--color-accent)', fontWeight: 600 }}>Admin</Link>
              )}
              <Link to="/profil" style={{ color: 'var(--color-text-dark)', fontWeight: 600, borderBottom: '2px solid var(--color-accent)' }}>
                {user.name || user.firstName}
              </Link>
              <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                Odjavi se
              </button>
            </>
          ) : (
            <>
              <Link to="/prijava" style={{ color: 'var(--color-text-dark)' }}>Prijava</Link>
              <Link to="/registracija" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Registracija
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
