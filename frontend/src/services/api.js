import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper: create authenticated axios instance
const authAxios = async (getIdToken) => {
  const token = await getIdToken();
  return axios.create({
    baseURL: API_URL,
    headers: { Authorization: `Bearer ${token}` }
  });
};

// Restaurants
export const getRestaurants = (params = {}) => axios.get(`${API_URL}/restaurants`, { params });
export const getRestaurantById = (id) => axios.get(`${API_URL}/restaurants/${id}`);
export const createRestaurant = async (data, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.post('/restaurants', data);
};
export const updateRestaurant = async (id, data, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.put(`/restaurants/${id}`, data);
};
export const deleteRestaurant = async (id, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.delete(`/restaurants/${id}`);
};

// Menu
export const getMenu = (restaurantId) => axios.get(`${API_URL}/menu/${restaurantId}`);
export const createMenuItem = async (data, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.post('/menu', data);
};
export const updateMenuItem = async (id, data, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.put(`/menu/${id}`, data);
};
export const deleteMenuItem = async (id, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.delete(`/menu/${id}`);
};

// Orders
export const placeOrder = async (data, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.post('/orders', data);
};
export const getUserOrders = async (userId, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.get(`/orders/user/${userId}`);
};
export const getAllOrders = async (getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.get('/orders/all');
};
export const updateOrderStatus = async (orderId, status, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.put(`/orders/${orderId}`, { status });
};

// Reviews
export const getReviews = (restaurantId) => axios.get(`${API_URL}/reviews/${restaurantId}`);
export const submitReview = async (data, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.post('/reviews', data);
};

// Users (admin)
export const getAllUsers = async (getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.get('/users');
};
export const updateUserRole = async (userId, role, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.put(`/users/${userId}/role`, { role });
};
export const deleteUser = async (userId, getIdToken) => {
  const api = await authAxios(getIdToken);
  return api.delete(`/users/${userId}`);
};
