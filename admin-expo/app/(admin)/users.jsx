import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import api from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { confirmAsync } from '../../src/utils/confirm';
import { CenterSpinner, Glass, Input, Page, Pill, Spinner, Table, useAdminLayout } from '../../src/components/common/ui';
import { C, W, rgba } from '../../src/constants/theme';
import { fdate, num } from '../../src/utils/format';

export default function Users() {
  const toast = useToast();
  const { isSm } = useAdminLayout();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [activity, setActivity] = useState(null);
  const [activityLoading, setActivityLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { q: search || undefined } });
      setUsers(data.users || []);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Impossible de charger les utilisateurs');
    } finally {
      setLoading(false);
    }
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const openActivity = async (user) => {
    setSelected(user);
    setActivityLoading(true);
    try {
      const { data } = await api.get(`/admin/users/${user._id}`);
      setActivity(data);
    } catch {
      toast.error("Impossible de charger l'activité de cet utilisateur");
    } finally {
      setActivityLoading(false);
    }
  };

  const closeModal = () => { setSelected(null); setActivity(null); };

  const toggleBlocked = async (user) => {
    const action = user.isBlocked ? 'débloquer' : 'bloquer';
    if (!(await confirmAsync(`Confirmer : ${action} le compte de ${user.firstName} ${user.lastName} ?`))) return;
    try {
      const { data } = await api.put(`/admin/users/${user._id}/block`, { blocked: !user.isBlocked });
      setUsers((prev) => prev.map((u) => (u._id === user._id ? data.user : u)));
      if (selected?._id === user._id) setSelected(data.user);
      toast.success(`Compte ${data.user.isBlocked ? 'bloqué' : 'débloqué'}`);
    } catch {
      toast.error('Impossible de mettre à jour ce compte');
    }
  };

  const columns = [
    { key: 'user', title: 'Utilisateur', width: 280 },
    { key: 'role', title: 'Rôle', width: 170 },
    { key: 'status', title: 'Statut', width: 130 },
    { key: 'date', title: 'Inscrit le', width: 130 },
    { key: 'actions', title: 'Actions', width: 150 },
  ];

  const renderCell = (key, u) => {
    switch (key) {
      case 'user':
        return (
          <Pressable onPress={() => openActivity(u)}>
            <Text style={{ color: '#fff', fontWeight: '500' }}>{u.firstName} {u.lastName}</Text>
            <Text style={{ color: W(0.5), fontSize: 14 }}>{u.email}</Text>
          </Pressable>
        );
      case 'role':
        return u.role === 'admin' ? (
          <Pill bg={rgba(C.purple500, 0.2)} color={C.purple300} border={rgba(C.purple500, 0.3)} style={styles.left}>Administrateur</Pill>
        ) : (
          <Pill bg={rgba(C.gray500, 0.2)} color={C.gray300} border={rgba(C.gray500, 0.3)} style={styles.left}>Client</Pill>
        );
      case 'status':
        return u.isBlocked ? (
          <Pill bg={rgba(C.red500, 0.2)} color={C.red300} border={rgba(C.red500, 0.3)} style={styles.left}>Bloqué</Pill>
        ) : (
          <Pill bg={rgba(C.green500, 0.2)} color={C.green300} border={rgba(C.green500, 0.3)} style={styles.left}>Actif</Pill>
        );
      case 'date':
        return <Text style={{ color: W(0.6), fontSize: 14 }}>{fdate(u.createdAt)}</Text>;
      case 'actions':
        return u.role !== 'admin' ? (
          <Pressable
            onPress={() => toggleBlocked(u)}
            style={[styles.blockBtn, u.isBlocked
              ? { backgroundColor: rgba(C.green500, 0.2), borderColor: rgba(C.green500, 0.3) }
              : { backgroundColor: rgba(C.red500, 0.2), borderColor: rgba(C.red500, 0.3) }]}
          >
            <Feather name={u.isBlocked ? 'shield' : 'shield-off'} size={14} color={u.isBlocked ? C.green300 : C.red300} />
            <Text style={{ fontSize: 14, color: u.isBlocked ? C.green300 : C.red300 }}>{u.isBlocked ? 'Débloquer' : 'Bloquer'}</Text>
          </Pressable>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <Page maxWidth={1152}>
      <View style={{ marginBottom: 32 }}>
        <Text style={styles.h1}>Utilisateurs</Text>
        <Text style={{ color: W(0.6) }}>{users.length} compte{users.length > 1 ? 's' : ''}</Text>
      </View>

      <View style={{ marginBottom: 24, maxWidth: 448, justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: 16, zIndex: 1 }}><Feather name="search" size={20} color={W(0.4)} /></View>
        <Input value={search} onChangeText={setSearch} placeholder="Rechercher par nom ou email..." style={{ paddingLeft: 44 }} />
      </View>

      <Glass radius={24} style={{ overflow: 'hidden' }}>
        {loading ? (
          <CenterSpinner py={96} size={48} />
        ) : (
          <Table
            columns={columns}
            rows={users}
            keyOf={(u) => u._id}
            renderCell={renderCell}
            empty={<Text style={{ padding: 48, textAlign: 'center', color: W(0.4) }}>Aucun utilisateur trouvé</Text>}
          />
        )}
      </Glass>

      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={closeModal}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeModal} />
          {selected && (
            <View style={styles.modal}>
              <ScrollView>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                  <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{selected.firstName} {selected.lastName}</Text>
                  <Pressable onPress={closeModal} hitSlop={10}><Feather name="x" size={20} color={W(0.5)} /></Pressable>
                </View>

                <View style={[{ gap: 12, marginBottom: 24 }, isSm && { flexDirection: 'row' }]}>
                  <View style={[styles.info, isSm && { flex: 1 }]}><Feather name="mail" size={14} color={W(0.7)} /><Text style={styles.infoText}>{selected.email}</Text></View>
                  <View style={[styles.info, isSm && { flex: 1 }]}><Feather name="phone" size={14} color={W(0.7)} /><Text style={styles.infoText}>{selected.phone || 'Non renseigné'}</Text></View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Feather name="shopping-bag" size={16} color="#fff" />
                  <Text style={{ color: '#fff', fontWeight: '600' }}>Commandes</Text>
                </View>
                {activityLoading ? (
                  <View style={{ paddingVertical: 32, alignItems: 'center' }}><Spinner size={32} /></View>
                ) : activity?.orders?.length > 0 ? (
                  <View style={{ gap: 8 }}>
                    {activity.orders.map((o) => (
                      <View key={o._id} style={styles.orderRow}>
                        <Text style={{ color: W(0.8), fontFamily: 'monospace', fontSize: 14 }}>{o.orderNumber}</Text>
                        <Text style={{ color: W(0.5), fontSize: 14, textTransform: 'capitalize' }}>{o.status.replace(/_/g, ' ')}</Text>
                        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{num(o.total)} DT</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={{ color: W(0.4), fontSize: 14 }}>Aucune commande</Text>
                )}
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </Page>
  );
}

const styles = StyleSheet.create({
  h1: { color: '#fff', fontSize: 30, fontWeight: '900', marginBottom: 8 },
  left: { alignSelf: 'flex-start' },
  blockBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, alignSelf: 'flex-start' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  modal: { backgroundColor: C.gray900, borderWidth: 1, borderColor: W(0.1), borderRadius: 16, padding: 24, width: '100%', maxWidth: 672, maxHeight: '85%' },
  info: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { color: W(0.7), fontSize: 14, flexShrink: 1 },
  orderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 12, backgroundColor: W(0.05), borderRadius: 12 },
});
