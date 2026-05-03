import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost:5000/api' 
  : 'http://172.20.10.4:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Add token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('userToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      AsyncStorage.removeItem('userToken');
    }
    return Promise.reject(error);
  }
);

export const vehicleAPI = {
  getAll: () => api.get('/vehicles'),
  getById: (id) => api.get(`/vehicles/${id}`),
  create: (data) => api.post('/vehicles', data),
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  delete: (id) => api.delete(`/vehicles/${id}`),
  search: (params) => api.get('/vehicles/search', { params }),
};

export const categoryAPI = {
  getAll: (role) => api.get('/categories', { params: { role } }),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  toggle: (id) => api.put(`/categories/${id}/toggle`),
  delete: (id) => api.delete(`/categories/${id}`),
  getSubcategories: (id) => api.get(`/categories/${id}/subcategories`),
};

export const supplierAPI = {
  register: (data) => api.post('/suppliers/register', data),
  login: (data) => api.post('/suppliers/login', data),
  getAll: () => api.get('/suppliers'),
  getById: (id) => api.get(`/suppliers/${id}`),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`),
  getDashboard: () => api.get('/suppliers/dashboard'),
};

export const customerAPI = {
  register: (data) => api.post('/customers/register', data),
  login: (data) => api.post('/customers/login', data),
  getById: (id) => api.get(`/customers/${id}`),
};

export const sparePartAPI = {
  getAll: (params) => api.get('/spare-parts', { params }),
  getById: (id) => api.get(`/spare-parts/${id}`),
  create: (data) => api.post('/spare-parts', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/spare-parts/${id}`, data),
  delete: (id) => api.delete(`/spare-parts/${id}`),
  addImages: (id, images) => api.post(`/spare-parts/${id}/images`, images),
  addReview: (id, data) => api.post(`/spare-parts/${id}/reviews`, data),
  editReview: (id, reviewId, data) => api.put(`/spare-parts/${id}/reviews/${reviewId}`, data),
  getByVehicle: (params) => api.get('/spare-parts/vehicle/fitment', { params }),
  getVehicleFitments: (params) => api.get('/spare-parts/vehicle/fitments-list', { params }),
};

export const inventoryAPI = {
  getAll: (params) => api.get('/inventory', { params }),
  getById: (id) => api.get(`/inventory/${id}`),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  delete: (id) => api.delete(`/inventory/${id}`),
  reduceStock: (id, data) => api.post(`/inventory/${id}/reduce`, data),
  addStock: (id, data) => api.post(`/inventory/${id}/add-stock`, data),
  receiveStock: (id, data) => api.post(`/inventory/${id}/receive`, data),
  getLowStockAlerts: () => api.get('/inventory/alerts/low-stock'),
};

export const orderAPI = {
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, data) => api.put(`/orders/${id}/status`, data),
  updateItems: (id, data) => api.put(`/orders/${id}/items`, data),
  updatePayment: (id, data) => api.put(`/orders/${id}/payment`, data),
  cancel: (id, data) => api.post(`/orders/${id}/cancel`, data),
  delete: (id) => api.delete(`/orders/${id}`),
  getByCustomer: (params) => api.get('/orders/customer/orders', { params }),
  getDashboardStats: () => api.get('/orders/dashboard/stats'),
};

export default api;
