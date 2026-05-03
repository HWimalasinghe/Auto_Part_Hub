import React, { createContext, useState, useCallback } from 'react';
import { sparePartAPI, categoryAPI } from '../utils/api';

export const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async (role) => {
    setLoading(true);
    try {
      const response = await categoryAPI.getAll(role);
      setCategories(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProducts = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const response = await sparePartAPI.getAll(params);
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchProducts = useCallback(async (query) => {
    setLoading(true);
    try {
      const response = await sparePartAPI.getAll({ search: query });
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const getProductsByVehicle = useCallback(async (make, model, year) => {
    setLoading(true);
    try {
      const response = await sparePartAPI.getByVehicle({ make, model, year });
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const addProduct = useCallback(async (productData) => {
    setLoading(true);
    try {
      const response = await sparePartAPI.create(productData);
      const newProduct = response.data.sparePart || response.data;
      setProducts((prev) => [newProduct, ...prev]);
      setError(null);
      return { success: true, data: response.data };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const addCategory = useCallback(async (categoryData) => {
    setLoading(true);
    try {
      const response = await categoryAPI.create(categoryData);
      const newCategory = response.data.category || response.data;
      setCategories((prev) => [newCategory, ...prev]);
      setError(null);
      return { success: true, data: response.data };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleCategory = useCallback(async (categoryId) => {
    try {
      const response = await categoryAPI.toggle(categoryId);
      const updated = response.data.category;
      setCategories((prev) =>
        prev.map((c) => (c._id === categoryId ? updated : c))
      );
      return { success: true, category: updated };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  const deleteCategory = useCallback(async (categoryId) => {
    try {
      await categoryAPI.delete(categoryId);
      setCategories((prev) => prev.filter((c) => c._id !== categoryId));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  const value = {
    products,
    categories,
    loading,
    error,
    fetchCategories,
    fetchProducts,
    searchProducts,
    getProductsByVehicle,
    addProduct,
    addCategory,
    toggleCategory,
    deleteCategory,
  };

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
};

export const useProducts = () => {
  const context = React.useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
