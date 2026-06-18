import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { IconClipboard, IconPackage, IconArrowRight } from '../components/common/Icons';
import './OrdersPage.css';

const STATUS_LABELS = {
  na_cekanju: 'Na čekanju',
  placena: 'Plaćena',
  u_obradi: 'U obradi',
  isporucena: 'Isporučena',
  otkazana: 'Otkazana',
};

const STATUS_COLORS = {
  na_cekanju: '#f5c518',
  placena: '#2ec4b6',
  u_obradi: '#ff9f1c',
  isporucena: '#28a745',
  otkazana: '#e63946',
};

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders/moje');
        setOrders(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Greška pri učitavanju porudžbina.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return (
    <div className="orders-loading">
      <div className="spinner"></div>
      <p>Učitavanje porudžbina...</p>
    </div>
  );

  if (error) return (
    <div className="orders-error container">
      <p>{error}</p>
    </div>
  );

  return (
    <div className="orders-page fade-in">
      <div className="container">
        <h1>Moje porudžbine</h1>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <IconClipboard size={48} style={{ color: 'var(--color-text-muted)' }} />
            <h2>Nema porudžbina</h2>
            <p>Još uvijek nemate nijednu porudžbinu.</p>
            <Link to="/proizvodi" className="btn btn-primary">Kupujte sada</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div className="order-card" key={order._id}>
                <div className="order-card-header">
                  <div>
                    <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                    <span className="order-date">
                      {new Date(order.createdAt).toLocaleDateString('sr-RS', {
                        day: '2-digit', month: 'long', year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div
                    className="order-status-badge"
                    style={{ background: STATUS_COLORS[order.status] + '22', color: STATUS_COLORS[order.status] }}
                  >
                    {STATUS_LABELS[order.status] || order.status}
                  </div>
                </div>

                <div className="order-items-preview">
                  {order.items.slice(0, 3).map((item, i) => (
                    <div className="preview-item" key={i}>
                      <div className="preview-img img-placeholder" style={{ width: 50, height: 62 }}>
                        <IconPackage size={20} style={{ color: '#aaa' }} />
                      </div>
                      <div className="preview-info">
                        <span className="preview-name">{item.name}</span>
                        <span className="preview-meta">Vel. {item.size} × {item.quantity}</span>
                      </div>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <span className="more-items">+{order.items.length - 3} više</span>
                  )}
                </div>

                <div className="order-card-footer">
                  <span className="order-total">
                    Ukupno: <strong>{order.totalPrice.toFixed(2)} RSD</strong>
                  </span>
                  <Link to={`/porudzbina/${order._id}`} className="btn btn-outline order-detail-btn">
                    Detalji <IconArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrdersPage;
