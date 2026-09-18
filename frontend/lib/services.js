import api from './api';

const clean = (query) =>
  Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== '' && v !== null));

export const fetchProducts = async (query = {}) => (await api.get('/products', { params: clean(query) })).data;
export const fetchProductById = async (id) => (await api.get(`/products/${id}`)).data.product;
export const fetchRelatedProducts = async (id) => (await api.get(`/products/${id}/related`)).data.products;
export const fetchFeaturedProducts = async () => (await api.get('/products/featured')).data.products;
export const fetchProductReviews = async (id) => (await api.get(`/products/${id}/reviews`)).data.reviews;

export const checkStock = async (items) => (await api.post('/orders/check-stock', { items })).data;
export const validateCoupon = async (code, subtotal) => (await api.post('/coupons/validate', { code, subtotal })).data;
export const createOrder = async (payload) => (await api.post('/orders', payload)).data.order;
export const fetchOrderById = async (id) => (await api.get(`/orders/${id}`)).data.order;
export const fetchMyOrders = async () => (await api.get('/orders/my-orders')).data.orders;
export const cancelOrder = async (id, reason) => (await api.put(`/orders/${id}/cancel`, { reason })).data.order;

export const fetchStores = async () => (await api.get('/stores')).data.stores;
export const fetchAddresses = async () => (await api.get('/auth/addresses')).data.addresses || [];

export const fetchRecommendations = async ({ limit = 4, exclude = [] } = {}) =>
  (await api.get('/products/recommendations', { params: { limit, exclude: exclude.join(',') || undefined } })).data;
export const fetchNotifications = async () => (await api.get('/notifications')).data;

export const fetchBundles = async () => (await api.get('/bundles')).data.bundles;

export const requestReturn = async (id, { reason, items }) => (await api.post(`/orders/${id}/return`, { reason, items })).data.order;

export const markNotificationRead = async (id) => (await api.put(`/notifications/${id}/read`)).data.notification;
export const markAllNotificationsRead = async () => { await api.put('/notifications/read-all'); };
