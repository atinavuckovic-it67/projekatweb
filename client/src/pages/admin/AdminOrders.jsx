import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { IconCheckCircle, IconClock, IconChevronDown, IconChevronUp } from '../../components/common/Icons';
import './AdminOrders.css';

const STATUS_OPTIONS = [
  { value: 'na_cekanju', label: 'Na čekanju' },
  { value: 'placena', label: 'Plaćena' },
  { value: 'u_obradi', label: 'U obradi' },
  { value: 'isporucena', label: 'Isporučena' },
  { value: 'otkazana', label: 'Otkazana' },
];

const STATUS_COLORS = {
  na_cekanju: '#f5c518',
  placena: '#2ec4b6',
  u_obradi: '#ff9f1c',
  isporucena: '#28a745',
  otkazana: '#e63946',
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders');
        setOrders(data);
      } catch (e) {
        setError('Greška pri učitavanju porudžbina.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    setError(''); setSuccess('');
    try {
      const { data } = await API.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: data.status } : o));
      setSuccess('Status ažuriran!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (e) {
      setError(e.response?.data?.message || 'Greška pri ažuriranju.');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return (
    <div className="admin-loading"><div className="spinner"></div></div>
  );

  return (
    <div className="admin-orders fade-in">
      <div className="admin-container">
        <div className="admin-page-header">
          <div>
            <h1>Upravljanje porudžbinama</h1>
            <p className="admin-subtitle">Pregled i ažuriranje statusa svih porudžbina</p>
          </div>
          <div className="orders-count-badge">{orders.length} porudžbina</div>
        </div>

        {error && <div className="admin-alert error">{error}</div>}
        {success && <div className="admin-alert success">{success}</div>}

        <div className="orders-admin-list">
          {orders.length === 0 && <p className="empty-table">Nema porudžbina.</p>}
          {orders.map(order => (
            <div className="order-admin-card" key={order._id}>
              <div className="order-admin-header" onClick={() => setExpandedId(expandedId === order._id ? null : order._id)}>
                <div className="order-admin-meta">
                  <span className="mono-id">#{order._id.slice(-8).toUpperCase()}</span>
                  <span className="order-admin-user">{order.user?.name || 'N/A'} — {order.user?.email}</span>
                  <span className="order-admin-date">
                    {new Date(order.createdAt).toLocaleDateString('sr-RS')}
                  </span>
                </div>
                <div className="order-admin-controls">
                  <strong className="order-amount">{order.totalPrice.toFixed(0)} RSD</strong>
                  <select
                    className="status-select"
                    value={order.status}
                    onChange={e => handleStatusChange(order._id, e.target.value)}
                    disabled={updating === order._id}
                    style={{ color: STATUS_COLORS[order.status] }}
                    onClick={e => e.stopPropagation()}
                  >
                    {STATUS_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <span className="expand-icon">{expandedId === order._id ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />}</span>
                </div>
              </div>

              {expandedId === order._id && (
                <div className="order-admin-body">
                  <div className="order-items-detail">
                    {order.items.map((item, i) => (
                      <div className="order-item-row" key={i}>
                        <span className="item-name-admin">{item.name}</span>
                        <span className="item-size-admin">vel. {item.size}</span>
                        <span>× {item.quantity}</span>
                        <span className="item-price-admin">{(item.price * item.quantity).toFixed(0)} RSD</span>
                      </div>
                    ))}
                  </div>
                  <div className="shipping-info-admin">
                    <strong>Dostava:</strong>{' '}
                    {order.shippingAddress?.fullName}, {order.shippingAddress?.address},{' '}
                    {order.shippingAddress?.postalCode} {order.shippingAddress?.city},{' '}
                    {order.shippingAddress?.country}
                  </div>
                  <div className="payment-info-admin">
                    {order.isPaid
                      ? <span className="paid-chip"><IconCheckCircle size={13} /> Plaćeno</span>
                      : <span className="unpaid-chip"><IconClock size={13} /> Nije plaćeno</span>
                    }
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdminOrders;
