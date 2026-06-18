import React from 'react';
import { Link } from 'react-router-dom';
import { IconImage, IconStar } from '../common/Icons';

const ProductCard = ({ product }) => {
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <IconStar key={i} size={14} filled={i < rating} style={{ color: i < rating ? 'var(--color-gold)' : 'var(--color-border)' }} />
    ));
  };

  return (
    <div className="product-card glass fade-in" style={{
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-md)',
      transition: 'transform var(--transition-normal), box-shadow var(--transition-normal)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: 'var(--color-bg-card)',
      border: '1px solid var(--color-border)',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-5px)';
      e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'var(--shadow-md)';
    }}
    >
      <Link to={`/proizvod/${product._id}`} style={{ display: 'flex', flexDirection: 'column', height: '100%', color: 'inherit' }}>
        {/* Slika proizvoda sa sivim placeholderom */}
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0].startsWith('http') ? product.images[0] : `http://localhost:5000${product.images[0]}`}
            alt={product.name}
            style={{
              width: '100%',
              height: '320px',
              objectFit: 'cover',
              borderBottom: '1px solid var(--color-border)'
            }}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        
        <div className="img-placeholder" style={{
          height: '320px',
          display: (product.images && product.images.length > 0) ? 'none' : 'flex',
          borderBottom: '1px solid var(--color-border)',
          borderRadius: 0,
          aspectRatio: 'auto'
        }}>
          <IconImage size={32} style={{ color: '#bbb', marginBottom: '8px' }} />
          <span>Slika projekta - {product.name}</span>
        </div>

        {/* Informacije o proizvodu */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
          <span style={{
            fontSize: '0.8rem',
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '5px',
            fontWeight: '600'
          }}>
            {product.brand}
          </span>
          
          <h3 style={{
            fontFamily: 'var(--font-headings)',
            fontSize: '1.1rem',
            marginBottom: '10px',
            color: 'var(--color-text-dark)',
            lineHeight: '1.4',
            flex: 1
          }}>
            {product.name}
          </h3>

          {/* Ocene */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '10px' }}>
            <div style={{ display: 'flex' }}>
              {renderStars(Math.round(product.averageRating))}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              ({product.numReviews})
            </span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 'auto'
          }}>
            <span style={{
              fontSize: '1.25rem',
              fontWeight: '700',
              color: 'var(--color-accent)',
              fontFamily: 'var(--font-headings)'
            }}>
              {product.price.toLocaleString('sr-RS', { minimumFractionDigits: 2 })} RSD
            </span>
            
            <span style={{
              fontSize: '0.75rem',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-bg)',
              color: 'var(--color-text-muted)',
              border: '1px solid var(--color-border)',
              fontWeight: '500'
            }}>
              {product.gender}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
