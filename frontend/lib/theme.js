export const colors = {
  bg: '#0b0f1a',
  card: '#151b2b',
  card2: '#1d2540',
  border: '#2a3350',
  text: '#ffffff',
  muted: '#98a2b8',
  primary: '#3b82f6',
  primary2: '#8b5cf6',
  danger: '#ef4444',
  success: '#22c55e',
  warning: '#f59e0b',
};

export const formatPrice = (n) => `${(Number(n) || 0).toFixed(2)} TND`;

export const ORDER_STATUS = {
  pending: { label: 'En attente', color: colors.warning },
  confirmed: { label: 'Confirmée', color: colors.primary },
  processing: { label: 'En préparation', color: colors.primary },
  shipped: { label: 'Expédiée', color: colors.primary2 },
  out_for_delivery: { label: 'En livraison', color: colors.primary2 },
  delivered: { label: 'Livrée', color: colors.success },
  cancelled: { label: 'Annulée', color: colors.danger },
};
