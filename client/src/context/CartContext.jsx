import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { userInfo } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCart = useCallback(async () => {
    if (!userInfo) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.get('/cart');
      setCart(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri učitavanju korpe');
    } finally {
      setLoading(false);
    }
  }, [userInfo]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, size, quantity = 1) => {
    setLoading(true);
    try {
      const { data } = await API.post('/cart/add', { productId, size, quantity });
      setCart(data);
      setError(null);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Greška pri dodavanju u korpu';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (productId, size, quantity) => {
    setLoading(true);
    try {
      const { data } = await API.put('/cart/update', { productId, size, quantity });
      setCart(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri ažuriranju korpe');
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (productId, size) => {
    setLoading(true);
    try {
      const { data } = await API.delete(`/cart/remove/${productId}/${size}`);
      setCart(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri uklanjanju stavke');
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      const { data } = await API.delete('/cart/clear');
      setCart(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri pražnjenju korpe');
    } finally {
      setLoading(false);
    }
  };

  const cartCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const cartTotal = cart?.items?.reduce(
    (acc, item) => acc + (item.product?.price || 0) * item.quantity,
    0
  ) || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        cartCount,
        cartTotal,
        fetchCart,
        addToCart,
        updateItem,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart mora biti unutar CartProvider-a');
  return context;
};
