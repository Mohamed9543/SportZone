import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import api, { resolveImageUrl } from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { confirmAsync } from '../../src/utils/confirm';
import { Btn, CenterSpinner, Glass, GradientButton, Grid, GridCell, Input, Page, Pill, Select, useAdminLayout } from '../../src/components/common/ui';
import { C, W, rgba } from '../../src/constants/theme';
import { num } from '../../src/utils/format';

export default function Bundles() {
  const toast = useToast();
  const { isSm } = useAdminLayout();
  const [bundles, setBundles] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', items: [] });

  const load = async () => {
    setLoading(true);
    try {
      const [bundlesRes, productsRes] = await Promise.all([api.get('/bundles/all'), api.get('/all-products')]);
      setBundles(bundlesRes.data.bundles || []);
      setProducts(productsRes.data.products || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les packs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const addItem = (productId) => {
    if (!productId || form.items.some((i) => i.product === productId)) return;
    setForm((f) => ({ ...f, items: [...f.items, { product: productId, quantity: 1 }] }));
  };
  const removeItem = (productId) => setForm((f) => ({ ...f, items: f.items.filter((i) => i.product !== productId) }));
  const updateQuantity = (productId, quantity) =>
    setForm((f) => ({ ...f, items: f.items.map((i) => (i.product === productId ? { ...i, quantity: Math.max(1, quantity) } : i)) }));

  const handleSubmit = async () => {
    if (!form.name || !form.price) return toast.error('Veuillez remplir les champs obligatoires');
    if (form.items.length < 2) {
      toast.error('Un pack doit contenir au moins 2 produits');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/bundles', {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        products: form.items.map((i) => ({ product: i.product, quantity: i.quantity })),
      });
      toast.success('Pack créé');
      setForm({ name: '', description: '', price: '', items: [] });
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de créer ce pack');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!(await confirmAsync(`Désactiver le pack "${name}" ?`))) return;
    try {
      await api.delete(`/bundles/${id}`);
      load();
      toast.success('Pack désactivé');
    } catch {
      toast.error('Impossible de désactiver ce pack');
    }
  };

  const totalIndividuel = form.items.reduce((sum, i) => sum + (products.find((p) => p._id === i.product)?.price || 0) * i.quantity, 0);

  return (
    <Page maxWidth={1024}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, gap: 12, flexWrap: 'wrap' }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Feather name="package" size={24} color="#fff" />
            <Text style={styles.h1}>Packs sportifs</Text>
          </View>
          <Text style={{ color: W(0.6) }}>{bundles.length} pack{bundles.length > 1 ? 's' : ''}</Text>
        </View>
        <GradientButton onPress={() => setShowForm((s) => !s)} icon={<Feather name="plus" size={18} color="#fff" />}>Nouveau pack</GradientButton>
      </View>

      {showForm && (
        <Glass style={{ padding: 24, marginBottom: 32, gap: 16 }}>
          <Grid cols={isSm ? 2 : 1} gap={16}>
            <GridCell><Input placeholder="Nom du pack" value={form.name} onChangeText={(v) => setForm((f) => ({ ...f, name: v }))} /></GridCell>
            <GridCell><Input keyboardType="decimal-pad" placeholder="Prix du pack (DT)" value={form.price} onChangeText={(v) => setForm((f) => ({ ...f, price: v }))} /></GridCell>
          </Grid>
          <Input placeholder="Description" value={form.description} onChangeText={(v) => setForm((f) => ({ ...f, description: v }))} multiline numberOfLines={2} style={{ minHeight: 70, textAlignVertical: 'top' }} />

          <View>
            <Text style={{ color: W(0.6), fontSize: 14, marginBottom: 8 }}>Ajouter des produits au pack</Text>
            <Select
              value=""
              placeholder="Choisir un produit..."
              onChange={addItem}
              options={products.map((p) => ({ value: p._id, label: `${p.name} — ${p.price} DT` }))}
            />
          </View>

          {form.items.length > 0 && (
            <View style={{ gap: 8 }}>
              {form.items.map((item) => {
                const product = products.find((p) => p._id === item.product);
                if (!product) return null;
                return (
                  <View key={item.product} style={styles.itemRow}>
                    <Image source={{ uri: resolveImageUrl(product.images?.[0]?.url) }} style={{ width: 40, height: 40, borderRadius: 8 }} contentFit="cover" />
                    <Text style={{ flex: 1, color: '#fff', fontSize: 14 }}>{product.name} ({product.price} DT)</Text>
                    <TextInput
                      keyboardType="number-pad"
                      value={String(item.quantity)}
                      onChangeText={(v) => updateQuantity(item.product, parseInt(v, 10) || 1)}
                      style={styles.qty}
                    />
                    <Pressable onPress={() => removeItem(item.product)} hitSlop={8}><Feather name="x" size={16} color={C.red400} /></Pressable>
                  </View>
                );
              })}
              <Text style={{ fontSize: 12, color: W(0.4) }}>Total individuel : {num(totalIndividuel)} DT</Text>
            </View>
          )}

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Btn bg={C.green600} disabled={submitting} onPress={handleSubmit}>{submitting ? 'Création...' : 'Créer le pack'}</Btn>
            <Btn bg={W(0.1)} onPress={() => setShowForm(false)}>Annuler</Btn>
          </View>
        </Glass>
      )}

      {loading ? (
        <CenterSpinner py={80} size={48} />
      ) : bundles.length === 0 ? (
        <Glass style={{ padding: 48 }}><Text style={{ textAlign: 'center', color: W(0.4) }}>Aucun pack créé pour le moment.</Text></Glass>
      ) : (
        <Grid cols={isSm ? 2 : 1} gap={16}>
          {bundles.map((b) => (
            <GridCell key={b._id}>
              <Glass style={{ padding: 24 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12, gap: 8 }}>
                  <Text style={{ fontWeight: '700', color: '#fff', fontSize: 16, flexShrink: 1 }}>{b.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Pill bg={b.isActive ? rgba(C.green500, 0.2) : rgba(C.red500, 0.2)} color={b.isActive ? C.green300 : C.red300} style={{ paddingVertical: 4, paddingHorizontal: 8 }}>
                      {b.isActive ? 'Actif' : 'Inactif'}
                    </Pill>
                    {b.isActive && <Pressable onPress={() => handleDelete(b._id, b.name)} hitSlop={8}><Feather name="trash-2" size={16} color={C.red400} /></Pressable>}
                  </View>
                </View>
                <Text style={{ color: W(0.6), fontSize: 14, marginBottom: 12 }}>{b.description}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                  <Text style={{ fontSize: 20, fontWeight: '700', color: '#fff' }}>{b.price} DT</Text>
                  {b.originalTotal > b.price && <Text style={{ fontSize: 14, color: W(0.4), textDecorationLine: 'line-through' }}>{b.originalTotal} DT</Text>}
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
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: W(0.05), borderRadius: 12 },
  qty: { width: 64, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: C.gray800, borderWidth: 1, borderColor: W(0.1), borderRadius: 8, color: '#fff', fontSize: 14 },
});
