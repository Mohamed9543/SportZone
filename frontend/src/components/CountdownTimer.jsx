import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const getRemaining = (endDate) => {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
};

// Compte à rebours pour les ventes flash (Product.saleEndsAt). N'affiche rien si pas de date
// ou si la vente est déjà terminée.
const CountdownTimer = ({ endDate, className = '' }) => {
  const [remaining, setRemaining] = useState(() => (endDate ? getRemaining(endDate) : null));

  useEffect(() => {
    if (!endDate) return;
    const interval = setInterval(() => setRemaining(getRemaining(endDate)), 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  if (!endDate || !remaining) return null;

  return (
    <div className={`flex items-center gap-1.5 text-xs font-medium ${className}`}>
      <Clock size={12} />
      {remaining.days > 0 && <span>{remaining.days}j </span>}
      <span>{String(remaining.hours).padStart(2, '0')}:{String(remaining.minutes).padStart(2, '0')}:{String(remaining.seconds).padStart(2, '0')}</span>
    </div>
  );
};

export default CountdownTimer;
