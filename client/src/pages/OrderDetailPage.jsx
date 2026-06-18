import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { IconPackage, IconCheckCircle, IconClock, IconCreditCard } from '../components/common/Icons';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import './OrderDetailPage.css';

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

function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payLoading, setPayLoading] = useState(false);
  const [error, setError] = useState('');

  const [{ isPending }, paypalDispatch] = usePayPalScriptReducer();

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await API.get(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Greška pri učitavanju porudžbine.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  useEffect(() => {
    const loadPayPalScript = async () => {
      if (order && !order.isPaid) {
        try {
          const { data } = await API.get('/config/paypal');
          paypalDispatch({
            type: 'resetOptions',
            value: {
              'client-id': data.clientId,
              currency: 'EUR',
            },
          });
          paypalDispatch({ type: 'setLoadingStatus', value: 'pending' });
        } catch (err) {
          console.error('Greška pri učitavanju PayPal skripte:', err);
          setError('Nije moguće učitati PayPal sistem za plaćanje.');
        }
      }
    };
    loadPayPalScript();
  }, [order, paypalDispatch]);

  const handlePayPal = async (paypalOrderId) => {
    setPayLoading(true);
    try {
      const { data } = await API.put(`/orders/${id}/pay`, {
        paypalOrderId,
      });
      setOrder(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri plaćanju.');
    } finally {
      setPayLoading(false);
    }
  };

  if (loading) return (
    <div className="order-detail-loading">
      <div className="spinner"></div>
      <p>Učitavanje porudžbine...</p>
    </div>
  );

  if (error) return (
    <div className="order-detail-error container">
      <p>{error}</p>
      <Link to="/moje-porudzbine" className="btn btn-outline">← Nazad na porudžbine</Link>
    </div>
  );

  if (!order) return null;

  return (
    <div className="order-detail-page fade-in">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/moje-porudzbine')}>
          ← Nazad na porudžbine
        </button>

        <div className="order-detail-header">
          <div>
            <h1>Porudžbina #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="order-detail-date">
              {new Date(order.createdAt).toLocaleDateString('sr-RS', {
                day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          <div
            className="status-badge-large"
            style={{
              background: (STATUS_COLORS[order.status] || '#999') + '22',
              color: STATUS_COLORS[order.status] || '#999'
            }}
          >
            {STATUS_LABELS[order.status] || order.status}
          </div>
        </div>

        <div className="order-detail-layout">
          <div className="order-detail-main">
            {/* Stavke */}
            <div className="detail-section">
              <h2>Naručeni artikli</h2>
              <div className="detail-items">
                {order.items.map((item, i) => (
                  <div className="detail-item" key={i}>
                    <div className="detail-item-img img-placeholder" style={{ width: 70, height: 87 }}>
                      <IconPackage size={24} style={{ color: '#aaa' }} />
                    </div>
                    <div className="detail-item-info">
                      <span className="detail-item-name">{item.name}</span>
                      <span className="detail-item-meta">Veličina: {item.size} × {item.quantity} kom.</span>
                    </div>
                    <span className="detail-item-price">
                      {(item.price * item.quantity).toFixed(2)} RSD
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Adresa dostave */}
            <div className="detail-section">
              <h2>Adresa dostave</h2>
              <div className="shipping-details">
                <p><strong>{order.shippingAddress.fullName}</strong></p>
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.postalCode} {order.shippingAddress.city}</p>
                <p>{order.shippingAddress.country}</p>
              </div>
            </div>
          </div>

          {/* Sumarni panel */}
          <div className="order-detail-summary">
            <h2>Pregled plaćanja</h2>

            <div className="summary-row">
              <span>Ukupno artikala</span>
              <span>{order.items.reduce((a, i) => a + i.quantity, 0)}</span>
            </div>
            <div className="summary-row">
              <span>Dostava</span>
              <span>Besplatno</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-row total-row">
              <span>Ukupno</span>
              <strong>{order.totalPrice.toFixed(2)} RSD</strong>
            </div>

            <div className="payment-status">
              {order.isPaid ? (
                <div className="paid-badge">
                  <IconCheckCircle size={15} /> Plaćeno {order.paidAt
                    ? new Date(order.paidAt).toLocaleDateString('sr-RS')
                    : ''}
                </div>
              ) : (
                <>
                  <div className="unpaid-badge" style={{ marginBottom: '15px' }}><IconClock size={14} /> Nije plaćeno</div>
                  {isPending ? (
                    <div style={{ display: 'flex', justifyContent: 'center', margin: '15px 0' }}>
                      <div className="spinner"></div>
                    </div>
                  ) : (
                    <PayPalButtons
                      createOrder={(data, actions) => {
                        return actions.order.create({
                          purchase_units: [
                            {
                              amount: {
                                value: (order.totalPrice / 117).toFixed(2),
                              },
                            },
                          ],
                        });
                      }}
                      onApprove={async (data, actions) => {
                        try {
                          const details = await actions.order.capture();
                          await handlePayPal(details.id);
                        } catch (err) {
                          setError('Greška pri autorizaciji plaćanja.');
                        }
                      }}
                      onError={(err) => {
                        console.error('PayPal Error:', err);
                        setError('Došlo je do greške prilikom plaćanja putem PayPal-a.');
                      }}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetailPage;
