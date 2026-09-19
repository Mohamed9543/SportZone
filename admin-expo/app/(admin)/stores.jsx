import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import api from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { confirmAsync } from '../../src/utils/confirm';
import { Btn, CenterSpinner, Glass, GradientButton, Grid, GridCell, Input, Page, Pill, useAdminLayout } from '../../src/components/common/ui';
import { C, W, rgba } from '../../src/constants/theme';

const emptyForm = { name: '', street: '', city: '', zipCode: '', phone: '', openingHours: 'Lun-Sam 9h-19h' };

export default function Stores() {
  const toast = useToast();
  const { isSm } = useAdminLayout();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/stores/all');
      setStores(data.stores || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les magasins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.street || !form.city) return toast.error('Veuillez remplir les champs obligatoires');
    setSubmitting(true);
    try {
      await api.post('/stores', {
        name: form.name,
        address: { street: form.street, city: form.city, zipCode: form.zipCode },
        phone: form.phone,
        openingHours: form.openingHours,
      });
      toast.success('Magasin créé');
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de créer ce magasin');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!(await confirmAsync(`Désactiver le magasin "${name}" ?`))) return;
    try {
      await api.delete(`/stores/${id}`);
      load();
      toast.success('Magasin désactivé');
    } catch {
      toast.error('Impossible de désactiver ce magasin');
    }
  };

  const Line = ({ icon, children }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Feather name={icon} size={14} color={W(0.6)} />
      <Text style={{ color: W(0.6), fontSize: 14, flexShrink: 1 }}>{children}</Text>
    </View>
  );

  return (
    <Page maxWidth={896}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, gap: 12, flexWrap: 'wrap' }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Feather name="shopping-bag" size={24} color="#fff" />
            <Text style={styles.h1}>Magasins</Text>
          </View>
          <Text style={{ color: W(0.6) }}>Points de retrait Click & Collect</Text>
        </View>
        <GradientButton onPress={() => setShowForm((s) => !s)} icon={<Feather name="plus" size={18} color="#fff" />}>Nouveau magasin</GradientButton>
      </View>

      {showForm && (
        <Glass style={{ padding: 24, marginBottom: 32 }}>
          <Grid cols={isSm ? 2 : 1} gap={16}>
            <GridCell><Input placeholder="Nom du magasin" value={form.name} onChangeText={set('name')} /></GridCell>
            <GridCell><Input placeholder="Téléphone" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" /></GridCell>
            <GridCell span={2}><Input placeholder="Adresse" value={form.street} onChangeText={set('street')} /></GridCell>
            <GridCell><Input placeholder="Ville" value={form.city} onChangeText={set('city')} /></GridCell>
            <GridCell><Input placeholder="Code postal" value={form.zipCode} onChangeText={set('zipCode')} /></GridCell>
            <GridCell span={2}><Input placeholder="Horaires (ex: Lun-Sam 9h-19h)" value={form.openingHours} onChangeText={set('openingHours')} /></GridCell>
            <GridCell span={2}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Btn bg={C.green600} disabled={submitting} onPress={handleSubmit}>{submitting ? 'Création...' : 'Créer le magasin'}</Btn>
                <Btn bg={W(0.1)} onPress={() => setShowForm(false)}>Annuler</Btn>
              </View>
            </GridCell>
          </Grid>
        </Glass>
      )}

      {loading ? (
        <CenterSpinner py={80} size={48} />
      ) : stores.length === 0 ? (
        <Glass style={{ padding: 48 }}>
          <Text style={{ textAlign: 'center', color: W(0.4) }}>Aucun magasin. Ajoutez-en un pour activer le retrait en magasin au checkout.</Text>
        </Glass>
      ) : (
        <Grid cols={isSm ? 2 : 1} gap={16}>
          {stores.map((s) => (
            <GridCell key={s._id}>
              <Glass style={{ padding: 24 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12, gap: 8 }}>
                  <Text style={{ fontWeight: '700', color: '#fff', fontSize: 16, flexShrink: 1 }}>{s.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Pill bg={s.isActive ? rgba(C.green500, 0.2) : rgba(C.red500, 0.2)} color={s.isActive ? C.green300 : C.red300} style={{ paddingVertical: 4, paddingHorizontal: 8 }}>
                      {s.isActive ? 'Actif' : 'Inactif'}
                    </Pill>
                    {s.isActive && (
                      <Pressable onPress={() => handleDelete(s._id, s.name)} hitSlop={8}><Feather name="trash-2" size={16} color={C.red400} /></Pressable>
                    )}
                  </View>
                </View>
                <View style={{ gap: 8 }}>
                  <Line icon="map-pin">{s.address?.street}, {s.address?.city} {s.address?.zipCode}</Line>
                  <Line icon="phone">{s.phone}</Line>
                  <Line icon="clock">{s.openingHours}</Line>
                </View>
              </Glass>
            </GridCell>
          ))}
        </Grid>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  h1: { color: '#fff', fontSize: 30, fontWeight: '900' },
});
