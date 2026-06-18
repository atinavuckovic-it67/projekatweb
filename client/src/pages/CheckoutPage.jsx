import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../services/api';
import { IconPackage, IconCheckCircle, IconCreditCard } from '../components/common/Icons';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import './CheckoutPage.css';

const STATUS_LABELS = {
  na_cekanju: 'Na čekanju',
  placena: 'Plaćena',
  u_obradi: 'U obradi',
  isporucena: 'Isporučena',
  otkazana: 'Otkazana',
};

function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Srbija',
  });
  const [step, setStep] = useState('shipping'); // 'shipping' | 'payment' | 'success'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  const [{ isPending }, paypalDispatch] = usePayPalScriptReducer();

  useEffect(() => {
    const loadPayPalScript = async () => {
      if (step === 'success' && createdOrder) {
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
  }, [step, createdOrder, paypalDispatch]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName || !form.address || !form.city || !form.postalCode) {
      setError('Molimo popunite sva polja za dostavu.');
      return;
    }
    setError('');
    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.post('/orders', { shippingAddress: form });
      setCreatedOrder(data);
      setStep('success');
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri kreiranju porudžbine.');
    } finally {
      setLoading(false);
    }
  };

  const handlePayPalPay = async (paypalOrderId) => {
    if (!createdOrder) return;
    setLoading(true);
    try {
      await API.put(`/orders/${createdOrder._id}/pay`, {
        paypalOrderId,
      });
      clearCart();
      navigate('/moje-porudzbine');
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri plaćanju.');
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="checkout-empty fade-in">
        <h2>Korpa je prazna</h2>
        <p>Dodajte proizvode pre nastavka na plaćanje.</p>
      </div>
    );
  }

  return (
    <div className="checkout-page fade-in">
      <div className="container">
        <h1 className="checkout-title">Plaćanje</h1>

        {/* Progress stepper */}
        <div className="stepper">
          {['shipping', 'payment', 'success'].map((s, i) => (
            <React.Fragment key={s}>
              <div className={`step ${step === s ? 'active' : ''} ${
                (step === 'payment' && s === 'shipping') ||
                (step === 'success' && s !== 'success') ? 'done' : ''
              }`}>
                <div className="step-circle">{i + 1}</div>
                <span className="step-label">
                  {s === 'shipping' ? 'Dostava' : s === 'payment' ? 'Pregled' : 'Potvrda'}
                </span>
              </div>
              {i < 2 && <div className="step-line" />}
            </React.Fragment>
          ))}
        </div>

        {error && <div className="checkout-error">{error}</div>}

        <div className="checkout-layout">
          {/* Lijeva kolona */}
          <div className="checkout-main">
            {step === 'shipping' && (
              <div className="checkout-card fade-in">
                <h2>Podaci za dostavu</h2>
                <form onSubmit={handleShippingSubmit} className="shipping-form">
                  <div className="form-group">
                    <label>Ime i prezime</label>
                    <input
                      type="text"
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Marko Marković"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Adresa</label>
                    <input
                      type="text"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Ulica i broj"
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Grad</label>
                      <input
                        type="text"
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        placeholder="Beograd"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Poštanski broj</label>
                      <input
                        type="text"
                        name="postalCode"
                        value={form.postalCode}
                        onChange={handleChange}
                        placeholder="11000"
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Država</label>
                    <input
                      type="text"
                      name="country"
                      value={form.country}
                      onChange={handleChange}
                      placeholder="Srbija"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-full">
                    Nastavi na pregled →
                  </button>
                </form>
              </div>
            )}

            {step === 'payment' && (
              <div className="checkout-card fade-in">
                <h2>Pregled porudžbine</h2>
                <div className="order-review-items">
                  {cart.items.map((item) => (
                    <div className="review-item" key={`${item.product._id}-${item.size}`}>
                      <div className="review-item-img img-placeholder" style={{ width: 60, height: 75 }}>
                        <IconPackage size={20} style={{ color: '#aaa' }} />
                      </div>
                      <div className="review-item-info">
                        <strong>{item.product.name}</strong>
                        <span>Vel. {item.size} × {item.quantity}</span>
                      </div>
                      <span className="review-item-price">
                        {((item.product.price || 0) * item.quantity).toFixed(2)} RSD
                      </span>
                    </div>
                  ))}
                </div>

                <div className="shipping-info-box">
                  <h3>Adresa dostave</h3>
                  <p>{form.fullName}</p>
                  <p>{form.address}</p>
                  <p>{form.postalCode} {form.city}, {form.country}</p>
                  <button className="link-btn" onClick={() => setStep('shipping')}>Izmeni</button>
                </div>

                <div className="payment-methods">
                  <h3>Način plaćanja</h3>
                  <div className="paypal-box">
                    <div className="paypal-logo">PayPal</div>
                    <p className="paypal-note">Bićete preusmereni na PayPal za sigurno plaćanje.</p>
                  </div>
                </div>

                <button
                  className="btn btn-primary btn-full"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                >
                  {loading ? 'Obrada...' : 'Potvrdi i nastavi na plaćanje →'}
                </button>
                <button className="link-btn mt-10" onClick={() => setStep('shipping')}>
                  ← Nazad na dostavu
                </button>
              </div>
            )}

            {step === 'success' && createdOrder && (
              <div className="checkout-card success-card fade-in">
                <div className="success-icon"><IconCheckCircle size={48} style={{ color: 'var(--color-success)' }} /></div>
                <h2>Porudžbina kreirana!</h2>
                <p>Vaša porudžbina <strong>#{createdOrder._id.slice(-8).toUpperCase()}</strong> je uspješno kreirana.</p>
                <p className="success-note" style={{ marginBottom: '20px' }}>
                  Izvršite plaćanje porudžbine od <strong>{(createdOrder.totalPrice / 117).toFixed(2)} EUR</strong> (RSD {createdOrder.totalPrice.toLocaleString('sr-RS', { minimumFractionDigits: 2 })}) putem PayPal-a ispod.
                </p>

                {isPending ? (
                  <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
                    <div className="spinner"></div>
                  </div>
                ) : (
                  <div style={{ marginTop: '15px' }}>
                    <PayPalButtons
                      createOrder={(data, actions) => {
                        return actions.order.create({
                          purchase_units: [
                            {
                              amount: {
                                value: (createdOrder.totalPrice / 117).toFixed(2),
                              },
                            },
                          ],
                        });
                      }}
                      onApprove={async (data, actions) => {
                        try {
                          const details = await actions.order.capture();
                          await handlePayPalPay(details.id);
                        } catch (err) {
                          setError('Greška pri autorizaciji plaćanja.');
                        }
                      }}
                      onError={(err) => {
                        console.error('PayPal Error:', err);
                        setError('Došlo je do greške prilikom plaćanja putem PayPal-a.');
                      }}
                    />
                  </div>
                )}

                <button
                  className="link-btn mt-10"
                  onClick={() => {
                    clearCart();
                    navigate('/moje-porudzbine');
                  }}
                  style={{ width: '100%', textAlign: 'center', marginTop: '15px' }}
                >
                  Pogledaj moje porudžbine →
                </button>
              </div>
            )}
          </div>

          {/* Desna kolona - sumar */}
          <div className="checkout-summary">
            <h2>Vaša korpa</h2>
            {cart.items.map((item) => (
              <div className="summary-item" key={`${item.product._id}-${item.size}`}>
                <span className="summary-item-name">
                  {item.product.name} <small>(vel. {item.size})</small> × {item.quantity}
                </span>
                <span>{((item.product.price || 0) * item.quantity).toFixed(2)} RSD</span>
              </div>
            ))}
            <div className="summary-divider" />
            <div className="summary-total">
              <span>Ukupno</span>
              <strong>{cartTotal.toFixed(2)} RSD</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
