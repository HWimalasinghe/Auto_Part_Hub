import React, { createContext, useState, useCallback } from 'react';
import { orderAPI } from '../utils/api';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addToCart = useCallback((product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === product._id);
      
      if (existingItem) {
        return prevItems.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      
      return [...prevItems, { ...product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item._id !== productId)
    );
  }, []);

  const updateCartQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item._id === productId
          ? { ...item, quantity }
          : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const getCartTotal = useCallback(() => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }, [cartItems]);

  const createOrder = useCallback(async (orderData) => {
    setLoading(true);
    try {
      const response = await orderAPI.create(orderData);
      setOrders((prevOrders) => [...prevOrders, response.data.order]);
      clearCart();
      setError(null);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearCart]);

  const fetchOrders = useCallback(async (params) => {
    setLoading(true);
    try {
      const response = await orderAPI.getAll(params);
      setOrders(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateOrderStatus = useCallback(async (orderId, status, userType, userId) => {
    setLoading(true);
    try {
      await orderAPI.updateStatus(orderId, { status });
      // Force refresh from server
      if (userType === 'supplier') {
        await fetchOrders({ supplierId: userId });
      } else {
        await fetchOrders({ customerId: userId });
      }
      setError(null);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  // Customer edits item quantities in a pending order
  const editOrderItems = useCallback(async (orderId, updatedItems, userId) => {
    setLoading(true);
    try {
      await orderAPI.updateItems(orderId, { items: updatedItems });
      // Refresh to get recalculated totals
      await fetchOrders({ customerId: userId });
      setError(null);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  // Customer deletes a pending order
  const deleteOrder = useCallback(async (orderId, userId) => {
    setLoading(true);
    try {
      await orderAPI.delete(orderId);
      // Refresh list
      await fetchOrders({ customerId: userId });
      setError(null);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  // Customer pays for a shipped order → payment completed + status delivered
  const payOrder = useCallback(async (orderId, userId) => {
    setLoading(true);
    try {
      // Update payment status to completed
      await orderAPI.updatePayment(orderId, { 
        paymentStatus: 'completed', 
        transactionId: 'TXN-' + Date.now() 
      });
      // Update order status to delivered
      await orderAPI.updateStatus(orderId, { status: 'delivered' });
      // Refresh orders list
      await fetchOrders({ customerId: userId });
      setError(null);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  const value = {
    cartItems,
    orders,
    loading,
    error,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    getCartTotal,
    createOrder,
    fetchOrders,
    updateOrderStatus,
    editOrderItems,
    deleteOrder,
    payOrder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = React.useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
