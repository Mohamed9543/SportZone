import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

const pad = (n) => String(n).padStart(2, '0');

// Compte à rebours des ventes flash (Product.saleEndsAt). N'affiche rien sans date ou si la vente est terminée.
const CountdownTimer = ({ endDate, color = '#f87171' }) => {
  const [remaining, setRemaining] = useState(() => (endDate ? getRemaining(endDate) : null));

  useEffect(() => {
    if (!endDate) return undefined;
    const id = setInterval(() => setRemaining(getRemaining(endDate)), 1000);
    return () => clearInterval(id);
  }, [endDate]);

  if (!endDate || !remaining) return null;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name="time-outline" size={12} color={color} />
      <Text style={{ color, fontSize: 12, fontWeight: '500' }}>
        {remaining.days > 0 ? `${remaining.days}j ` : ''}{pad(remaining.hours)}:{pad(remaining.minutes)}:{pad(remaining.seconds)}
      </Text>
    </View>
  );
};

export default CountdownTimer;
