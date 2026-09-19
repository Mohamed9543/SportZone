import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import api from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { confirmAsync } from '../../src/utils/confirm';
import { Btn, CenterSpinner, Glass, GradientButton, Grid, GridCell, Input, Page, Pill, Select, Table, useAdminLayout } from '../../src/components/common/ui';
import DateInput from '../../src/components/common/DateInput';
import { C, W, rgba } from '../../src/constants/theme';
import { fdate } from '../../src/utils/format';

const emptyForm = { code: '', type: 'percent', value: '', minOrderAmount: '', maxUses: '', expiresAt: '' };

export default function Coupons() {
  const toast = useToast();
  const { isSm } = useAdminLayout();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/coupons');
      setCoupons(data.coupons || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les codes promo');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async () => {
    if (!form.code.trim() || !form.value) return toast.error('Veuillez remplir les champs obligatoires');
    setSubmitting(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: parseFloat(form.value),
        minOrderAmount: form.minOrderAmount ? parseFloat(form.minOrderAmount) : 0,
        maxUses: form.maxUses ? parseInt(form.maxUses, 10) : undefined,
        expiresAt: form.expiresAt || undefined,
      };
      await api.post('/coupons', payload);
      toast.success(`Code promo "${payload.code}" créé`);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de créer ce code promo');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, code) => {
    if (!(await confirmAsync(`Supprimer le code promo "${code}" ?`))) return;
    try {
      await api.delete(`/coupons/${id}`);
      setCoupons((prev) => prev.filter((c) => c._id !== id));
      toast.success('Code promo supprimé');
    } catch {
      toast.error('Impossible de supprimer ce code promo');
    }
  };

  const isExpired = (c) => c.expiresAt && new Date(c.expiresAt) < new Date();
  const isExhausted = (c) => c.maxUses && c.usedCount >= c.maxUses;

  const columns = [
    { key: 'code', title: 'Code', width: 150 },
    { key: 'discount', title: 'Réduction', width: 130 },
    { key: 'min', title: 'Min. commande', width: 160 },
    { key: 'uses', title: 'Utilisations', width: 140 },
    { key: 'expires', title: 'Expire le', width: 130 },
    { key: 'status', title: 'Statut', width: 120 },
    { key: 'actions', title: 'Actions', width: 100 },
  ];

  const renderCell = (key, c) => {
    switch (key) {
      case 'code': return <Text style={{ fontFamily: 'monospace', color: C.purple300, fontWeight: '700', fontSize: 16 }}>{c.code}</Text>;
      case 'discount': return <Text style={{ color: '#fff', fontSize: 16 }}>{c.type === 'percent' ? `${c.value}%` : `${c.value} DT`}</Text>;
      case 'min': return <Text style={{ color: W(0.7), fontSize: 16 }}>{c.minOrderAmount || 0} DT</Text>;
      case 'uses': return <Text style={{ color: W(0.7), fontSize: 16 }}>{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</Text>;
      case 'expires': return <Text style={{ color: W(0.7), fontSize: 16 }}>{c.expiresAt ? fdate(c.expiresAt) : '—'}</Text>;
      case 'status':
        return !c.isActive || isExpired(c) || isExhausted(c) ? (
          <Pill bg={rgba(C.red500, 0.2)} color={C.red300} border={rgba(C.red500, 0.3)} style={{ alignSelf: 'flex-start' }}>Inactif</Pill>
        ) : (
          <Pill bg={rgba(C.green500, 0.2)} color={C.green300} border={rgba(C.green500, 0.3)} style={{ alignSelf: 'flex-start' }}>Actif</Pill>
        );
      case 'actions':
        return (
          <Pressable onPress={() => handleDelete(c._id, c.code)} style={styles.del}>
            <Feather name="trash-2" size={16} color={C.red300} />
          </Pressable>
        );
      default: return null;
    }
  };

  return (
    <Page maxWidth={1024}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, gap: 12, flexWrap: 'wrap' }}>
        <View>
          <Text style={styles.h1}>Codes promo</Text>
          <Text style={{ color: W(0.6) }}>{coupons.length} code{coupons.length > 1 ? 's' : ''}</Text>
        </View>
        <GradientButton onPress={() => setShowForm((s) => !s)} px={20} py={12} icon={<Feather name="plus" size={18} color="#fff" />}>Nouveau code</GradientButton>
      </View>

      {showForm && (
        <Glass style={{ padding: 24, marginBottom: 32 }}>
          <Grid cols={isSm ? 3 : 1} gap={16}>
            <GridCell><Input placeholder="CODE (ex: SUMMER20)" value={form.code} onChangeText={set('code')} autoCapitalize="none" /></GridCell>
            <GridCell>
              <Select value={form.type} onChange={set('type')} options={[{ value: 'percent', label: 'Pourcentage (%)' }, { value: 'fixed', label: 'Montant fixe (DT)' }]} />
            </GridCell>
            <GridCell><Input keyboardType="decimal-pad" placeholder={form.type === 'percent' ? 'Valeur (ex: 20)' : 'Montant (DT)'} value={form.value} onChangeText={set('value')} /></GridCell>
            <GridCell><Input keyboardType="decimal-pad" placeholder="Montant minimum de commande (DT)" value={form.minOrderAmount} onChangeText={set('minOrderAmount')} /></GridCell>
            <GridCell><Input keyboardType="number-pad" placeholder="Nombre d'utilisations max" value={form.maxUses} onChangeText={set('maxUses')} /></GridCell>
            <GridCell><DateInput value={form.expiresAt} onChange={set('expiresAt')} /></GridCell>
            <GridCell span={3}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Btn bg={C.green600} disabled={submitting} onPress={handleSubmit}>{submitting ? 'Création...' : 'Créer le code'}</Btn>
                <Btn bg={W(0.1)} onPress={() => setShowForm(false)}>Annuler</Btn>
              </View>
            </GridCell>
          </Grid>
        </Glass>
      )}

      <Glass radius={24} style={{ overflow: 'hidden' }}>
        {loading ? (
          <CenterSpinner py={80} size={48} />
        ) : coupons.length === 0 ? (
          <View style={{ padding: 48, alignItems: 'center' }}>
            <Feather name="tag" size={40} color={W(0.4)} style={{ marginBottom: 16 }} />
            <Text style={{ color: W(0.4) }}>Aucun code promo créé</Text>
          </View>
        ) : (
          <Table columns={columns} rows={coupons} keyOf={(c) => c._id} renderCell={renderCell} />
        )}
      </Glass>
    </Page>
  );
}

const styles = StyleSheet.create({
  h1: { color: '#fff', fontSize: 30, fontWeight: '900', marginBottom: 4 },
  del: { padding: 8, borderRadius: 8, backgroundColor: rgba(C.red500, 0.2), alignSelf: 'flex-start' },
});
