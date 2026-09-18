export const colors = {
  bg: '#000000',
  card: '#111827',
  card2: '#1f2937',
  border: '#1f2937',
  text: '#ffffff',
  muted: '#9ca3af',
  primary: '#3b82f6',
  primary2: '#9333ea',
  purple: '#c084fc',
  danger: '#ef4444',
  success: '#22c55e',
  warning: '#f59e0b',
};

export const formatPrice = (n) => `${(Number(n) || 0).toLocaleString('fr-FR')} DT`;

export const ORDER_STATUS = {
  pending: { label: 'En attente', color: colors.warning },
  confirmed: { label: 'Confirmée', color: colors.primary },
  processing: { label: 'En préparation', color: colors.primary },
  shipped: { label: 'Expédiée', color: colors.primary2 },
  out_for_delivery: { label: 'En livraison', color: colors.primary2 },
  delivered: { label: 'Livrée', color: colors.success },
  cancelled: { label: 'Annulée', color: colors.danger },
};
