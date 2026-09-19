import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import api from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { CenterSpinner, Glass, Page } from '../../src/components/common/ui';
import { C, W, rgba } from '../../src/constants/theme';

export default function Reviews() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews', { params: { status: 'pending' } });
      setReviews(data.reviews || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les avis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const moderate = async (id, status) => {
    try {
      await api.put(`/admin/reviews/${id}`, { status });
      setReviews((prev) => prev.filter((r) => r._id !== id));
      toast.success(status === 'approved' ? 'Avis approuvé' : 'Avis rejeté');
    } catch {
      toast.error('Impossible de mettre à jour cet avis');
    }
  };

  return (
    <Page maxWidth={896}>
      <View style={{ marginBottom: 32 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Text style={styles.h1}>Avis à modérer</Text>
        </View>
        <Text style={{ color: W(0.6) }}>{reviews.length} avis en attente</Text>
      </View>

      {loading ? (
        <CenterSpinner py={80} size={48} />
      ) : reviews.length === 0 ? (
        <Glass style={{ padding: 48 }}><Text style={{ textAlign: 'center', color: W(0.4) }}>Aucun avis en attente de modération 🎉</Text></Glass>
      ) : (
        <View style={{ gap: 16 }}>
          {reviews.map((r) => (
            <Glass key={r._id} style={{ padding: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', flexShrink: 1 }}>
                  <Text style={{ color: '#fff', fontWeight: '500' }}>{r.user?.firstName} {r.user?.lastName}</Text>
                  {r.isVerifiedPurchase && (
                    <View style={styles.verified}>
                      <Feather name="check-circle" size={12} color={C.green400} />
                      <Text style={{ color: C.green400, fontSize: 12 }}>Achat vérifié</Text>
                    </View>
                  )}
                  <Text style={{ color: W(0.4), fontSize: 14 }}>sur {r.product?.name}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Feather key={i} name="star" size={14} color={i < r.rating ? C.yellow500 : C.gray700} />
                  ))}
                </View>
              </View>
              <Text style={{ color: W(0.8), marginBottom: 16 }}>{r.comment}</Text>
              <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
                <Pressable onPress={() => moderate(r._id, 'approved')} style={[styles.btn, { backgroundColor: rgba(C.green500, 0.2), borderColor: rgba(C.green500, 0.3) }]}>
                  <Feather name="check" size={16} color={C.green300} />
                  <Text style={{ color: C.green300, fontSize: 14 }}>Approuver</Text>
                </Pressable>
                <Pressable onPress={() => moderate(r._id, 'rejected')} style={[styles.btn, { backgroundColor: rgba(C.red500, 0.2), borderColor: rgba(C.red500, 0.3) }]}>
                  <Feather name="x" size={16} color={C.red300} />
                  <Text style={{ color: C.red300, fontSize: 14 }}>Rejeter</Text>
                </Pressable>
              </View>
            </Glass>
          ))}
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  h1: { color: '#fff', fontSize: 30, fontWeight: '900' },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: rgba(C.green500, 0.1), paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
});
