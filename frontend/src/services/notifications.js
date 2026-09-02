import api from './api';

export const fetchNotifications = async () => {
  const { data } = await api.get('/notifications');
  return data;
};

export const markNotificationRead = async (id) => {
  const { data } = await api.put(`/notifications/${id}/read`);
  return data.notification;
};

export const markAllNotificationsRead = async () => {
  await api.put('/notifications/read-all');
};
