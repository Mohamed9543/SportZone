import api from './api';

export const checkStock = async (items) => {
  const { data } = await api.post('/orders/check-stock', { items });
  return data;
};

export const validateCoupon = async (code, subtotal) => {
  const { data } = await api.post('/coupons/validate', { code, subtotal });
  return data;
};

export const createOrder = async (orderPayload) => {
  const { data } = await api.post('/orders', orderPayload);
  return data.order;
};

export const fetchOrderById = async (id) => {
  const { data } = await api.get(`/orders/${id}`);
  return data.order;
};

export const fetchMyOrders = async () => {
  const { data } = await api.get('/orders/my-orders');
  return data.orders;
};

export const cancelOrder = async (id, reason) => {
  const { data } = await api.put(`/orders/${id}/cancel`, { reason });
  return data.order;
};

export const requestReturn = async (id, { reason, items }) => {
  const { data } = await api.post(`/orders/${id}/return`, { reason, items });
  return data.order;
};
