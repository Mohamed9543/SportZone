export const colors = {
  bg: '#000000',
  card: '#0d1322',
  card2: '#161e2e',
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

export const GRADIENT_BG = ['#000000', '#111827', '#000000'];
export const GRADIENT_BTN = ['#2563eb', '#9333ea'];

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
