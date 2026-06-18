import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import ProductCard from '../components/products/ProductCard';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchParams, setSearchParams] = useSearchParams();

  // Lokalna stanja za filtere sinhronizovana sa URL params
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [gender, setGender] = useState(searchParams.get('gender') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [size, setSize] = useState(searchParams.get('size') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '');

  // Preuzimanje proizvoda
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const queryParams = new URLSearchParams(searchParams).toString();
        const { data } = await API.get(`/products?${queryParams}`);
        setProducts(data.products || []);
      } catch (err) {
        setError('Došlo je do greške pri učitavanju proizvoda.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchParams]);

  // Slanje filtera u URL
  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    
    const params = {};
    if (search) params.search = search;
    if (gender) params.gender = gender;
    if (category) params.category = category;
    if (size) params.size = size;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;

    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setSearch('');
    setGender('');
    setCategory('');
    setSize('');
    setMinPrice('');
    setMaxPrice('');
    setSort('');
    setSearchParams({});
  };

  return (
    <div className="container fade-in" style={{ padding: '40px 20px' }}>
      <h1 style={{ fontFamily: 'var(--font-headings)', fontSize: '2.5rem', marginBottom: '10px', color: 'var(--color-primary)' }}>
        Kolekcija Proizvoda
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '30px' }}>
        Pronađite savršenu odevnu kombinaciju u našem asortimanu.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }}>
        {/* Filteri (horizontalno na vecim ekranima, vertikalno na manjim) */}
        <form onSubmit={handleApplyFilters} className="glass" style={{
          padding: '25px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-bg-card)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          alignItems: 'end'
        }}>
          {/* Pretraga */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Pretraga</label>
            <input
              type="text"
              placeholder="Pretraži..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)' }}
            />
          </div>

          {/* Pol */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Pol</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)' }}
            >
              <option value="">Svi polovi</option>
              <option value="Muško">Muški</option>
              <option value="Žensko">Ženski</option>
              <option value="Unisex">Unisex</option>
            </select>
          </div>

          {/* Kategorija */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Kategorija</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)' }}
            >
              <option value="">Sve kategorije</option>
              <option value="Majice">Majice</option>
              <option value="Pantalone">Pantalone</option>
              <option value="Haljine">Haljine</option>
              <option value="Jakne">Jakne</option>
              <option value="Obuća">Obuća</option>
              <option value="Tašne">Tašne</option>
              <option value="Aksesori">Aksesori</option>
            </select>
          </div>

          {/* Velicina */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Veličina</label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)' }}
            >
              <option value="">Sve veličine</option>
              <option value="XS">XS</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
              <option value="XXL">XXL</option>
              <option value="One Size">One Size</option>
            </select>
          </div>

          {/* Min Cena */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Cena od (RSD)</label>
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)' }}
            />
          </div>

          {/* Max Cena */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Cena do (RSD)</label>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)' }}
            />
          </div>

          {/* Sortiranje */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Sortiraj po</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text-dark)' }}
            >
              <option value="">Najnovije</option>
              <option value="priceAsc">Cena: Rastuća</option>
              <option value="priceDesc">Cena: Opadajuća</option>
              <option value="rating">Prosečna ocena</option>
            </select>
          </div>

          {/* Dugmad */}
          <div style={{ display: 'flex', gap: '10px', gridColumn: 'span 1' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '12px' }}>
              Filtriraj
            </button>
            <button type="button" onClick={handleClearFilters} className="btn btn-outline" style={{ padding: '12px' }} title="Resetuj filtere">
              Reset
            </button>
          </div>
        </form>

        {/* Prikaz proizvoda */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <h3>Učitavanje proizvoda...</h3>
          </div>
        ) : error ? (
          <div style={{
            backgroundColor: 'rgba(230, 57, 70, 0.1)',
            color: 'var(--color-danger)',
            padding: '20px',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center'
          }}>
            {error}
          </div>
        ) : products.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            backgroundColor: 'var(--color-bg-card)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)'
          }}>
            <h3>Nema pronađenih proizvoda</h3>
            <p style={{ color: 'var(--color-text-muted)', marginTop: '10px' }}>Pokušajte da izmenite filtere pretrage.</p>
            <button onClick={handleClearFilters} className="btn btn-primary" style={{ marginTop: '20px' }}>Prikaži sve</button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '30px'
          }}>
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
