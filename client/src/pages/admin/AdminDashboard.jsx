import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { IconDollar, IconPackage, IconCheckCircle, IconTag, IconClipboard, IconBarChart, IconArrowRight } from '../../components/common/Icons';
import './AdminDashboard.css';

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

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordRes, prodRes] = await Promise.all([
          API.get('/orders'),
          API.get('/products'),
        ]);
        setOrders(ordRes.data);
        setProducts(prodRes.data.products || prodRes.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalRevenue = orders
    .filter(o => o.isPaid)
    .reduce((acc, o) => acc + o.totalPrice, 0);

  const statsCards = [
    { label: 'Ukupan prihod', value: `${totalRevenue.toFixed(0)} RSD`, icon: <IconDollar size={22} />, color: '#2ec4b6' },
    { label: 'Sve porudžbine', value: orders.length, icon: <IconPackage size={22} />, color: '#e94560' },
    { label: 'Plaćene', value: orders.filter(o => o.isPaid).length, icon: <IconCheckCircle size={22} />, color: '#28a745' },
    { label: 'Proizvodi', value: products.length, icon: <IconTag size={22} />, color: '#ff9f1c' },
  ];

  if (loading) return (
    <div className="admin-loading">
      <div className="spinner"></div>
      <p>Učitavanje podataka...</p>
    </div>
  );

  return (
    <div className="admin-dashboard fade-in">
      <div className="admin-container">
        <div className="admin-header">
          <h1>Admin Panel</h1>
          <p className="admin-subtitle">Pregled i upravljanje prodavnicom</p>
        </div>

        <div className="stats-grid">
          {statsCards.map((card) => (
            <div className="stat-card" key={card.label} style={{ borderTop: `4px solid ${card.color}` }}>
              <div className="stat-icon">{card.icon}</div>
              <div className="stat-info">
                <span className="stat-value">{card.value}</span>
                <span className="stat-label">{card.label}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="admin-quick-links">
          <Link to="/admin/proizvodi" className="quick-link-card">
            <span className="ql-icon"><IconTag size={22} /></span>
            <div>
              <h3>Upravljanje proizvodima</h3>
              <p>Dodaj, uredi ili obriši proizvode</p>
            </div>
            <span className="ql-arrow"><IconArrowRight size={18} /></span>
          </Link>
          <Link to="/admin/porudzbine" className="quick-link-card">
            <span className="ql-icon"><IconClipboard size={22} /></span>
            <div>
              <h3>Upravljanje porudžbinama</h3>
              <p>Ažuriraj statuse porudžbina</p>
            </div>
            <span className="ql-arrow"><IconArrowRight size={18} /></span>
          </Link>
          <Link to="/admin/zalihe" className="quick-link-card">
            <span className="ql-icon"><IconBarChart size={22} /></span>
            <div>
              <h3>Upravljanje zalihama</h3>
              <p>Pregled i izmena zaliha po veličini</p>
            </div>
            <span className="ql-arrow"><IconArrowRight size={18} /></span>
          </Link>
        </div>

        <div className="recent-section">
          <div className="section-header">
            <h2>Nedavne porudžbine</h2>
            <Link to="/admin/porudzbine" className="see-all">Vidi sve <IconArrowRight size={13} /></Link>
          </div>
          <div className="recent-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Korisnik</th>
                  <th>Iznos</th>
                  <th>Status</th>
                  <th>Datum</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((order) => (
                  <tr key={order._id}>
                    <td className="order-id-cell">#{order._id.slice(-6).toUpperCase()}</td>
                    <td>{order.user?.name || 'N/A'}</td>
                    <td><strong>{order.totalPrice.toFixed(0)} RSD</strong></td>
                    <td>
                      <span
                        className="status-pill"
                        style={{
                          background: (STATUS_COLORS[order.status] || '#999') + '22',
                          color: STATUS_COLORS[order.status] || '#999'
                        }}
                      >
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                    </td>
                    <td className="date-cell">
                      {new Date(order.createdAt).toLocaleDateString('sr-RS')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <p className="empty-table">Nema porudžbina za prikaz.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
